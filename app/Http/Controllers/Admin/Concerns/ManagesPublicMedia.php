<?php

namespace App\Http\Controllers\Admin\Concerns;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

trait ManagesPublicMedia
{
    /**
     * Simpan file gambar ke disk public, optimalkan resolusi/kompresi tanpa mengubah nama file,
     * dan kembalikan path URL /storage/...
     */
    protected function storePublicPhoto(UploadedFile $file, string $directory, int $maxDimension = 1600): string
    {
        $path = $file->store($directory, 'public');
        $fullPath = Storage::disk('public')->path($path);

        $this->optimizeStoredImage($fullPath, $maxDimension);

        return '/storage/' . $path;
    }

    /**
     * Perkecil dimensi gambar melebihi batas dan kompres ulang dengan kualitas tinggi
     * menggunakan GD (menjaga orientasi EXIF & transparansi PNG/WebP).
     */
    protected function optimizeStoredImage(string $fullPath, int $maxDimension = 1600, int $jpegQuality = 82): void
    {
        if (! extension_loaded('gd') || ! is_file($fullPath)) {
            return;
        }

        $info = @getimagesize($fullPath);
        if (! $info || empty($info[0]) || empty($info[1]) || empty($info[2])) {
            return;
        }

        [$origW, $origH, $type] = $info;
        if (! in_array($type, [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            return;
        }

        $needsResize = max($origW, $origH) > $maxDimension;
        $needsRecompress = filesize($fullPath) > 350 * 1024;
        if (! $needsResize && ! $needsRecompress) {
            return;
        }

        $src = match ($type) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($fullPath),
            IMAGETYPE_PNG => @imagecreatefrompng($fullPath),
            IMAGETYPE_WEBP => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($fullPath) : false,
            default => false,
        };

        if (! $src) {
            return;
        }

        if ($type === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $exif = @exif_read_data($fullPath);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            $src = match ($orientation) {
                3 => imagerotate($src, 180, 0) ?: $src,
                6 => imagerotate($src, -90, 0) ?: $src,
                8 => imagerotate($src, 90, 0) ?: $src,
                default => $src,
            };
            $origW = imagesx($src);
            $origH = imagesy($src);
        }

        $targetW = $origW;
        $targetH = $origH;
        if (max($origW, $origH) > $maxDimension) {
            $scale = $maxDimension / max($origW, $origH);
            $targetW = max(1, (int) round($origW * $scale));
            $targetH = max(1, (int) round($origH * $scale));
        }

        $dst = imagecreatetruecolor($targetW, $targetH);
        if (! $dst) {
            unset($src);
            return;
        }

        if ($type === IMAGETYPE_PNG || $type === IMAGETYPE_WEBP) {
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            $transparent = imagecolorallocatealpha($dst, 0, 0, 0, 127);
            imagefilledrectangle($dst, 0, 0, $targetW, $targetH, $transparent);
        }

        imagecopyresampled($dst, $src, 0, 0, 0, 0, $targetW, $targetH, $origW, $origH);

        $tmpPath = $fullPath . '.opt.tmp';
        $written = match ($type) {
            IMAGETYPE_JPEG => (function () use ($dst, $tmpPath, $jpegQuality) {
                imageinterlace($dst, true);
                return @imagejpeg($dst, $tmpPath, $jpegQuality);
            })(),
            IMAGETYPE_PNG => @imagepng($dst, $tmpPath, 7),
            IMAGETYPE_WEBP => function_exists('imagewebp') ? @imagewebp($dst, $tmpPath, $jpegQuality) : false,
            default => false,
        };

        unset($src, $dst);

        if ($written && is_file($tmpPath)) {
            $oldSize = @filesize($fullPath) ?: PHP_INT_MAX;
            $newSize = @filesize($tmpPath) ?: PHP_INT_MAX;
            if ($needsResize || $newSize < $oldSize) {
                @rename($tmpPath, $fullPath);
            } else {
                @unlink($tmpPath);
            }
        } elseif (is_file($tmpPath)) {
            @unlink($tmpPath);
        }
    }

    /**
     * Ganti foto lama dengan foto baru bila ada file diunggah, atau pertahankan yang lama.
     */
    protected function replacePublicPhoto(
        ?UploadedFile $newFile,
        string $directory,
        ?string $oldPath,
        string $fallback = ''
    ): string {
        if (! $newFile) {
            return $oldPath ?: $fallback;
        }

        $newPath = $this->storePublicPhoto($newFile, $directory);
        $this->deletePublicPhoto($oldPath);

        return $newPath;
    }

    /**
     * Hapus file media di disk public jika path berasal dari /storage/...
     */
    protected function deletePublicPhoto(?string $photoPath): void
    {
        if (! $photoPath || ! str_starts_with($photoPath, '/storage/')) {
            return;
        }

        $relativePath = substr($photoPath, strlen('/storage/'));
        if ($relativePath === '' || str_contains($relativePath, '..') || str_contains($relativePath, "\0")) {
            return;
        }

        if (Storage::disk('public')->exists($relativePath)) {
            Storage::disk('public')->delete($relativePath);
        }
    }
}
