<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Models\HalamanHeader;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

trait ManagesPageHeader
{
    /**
     * Validasi dan simpan perubahan judul & subjudul header halaman publik.
     */
    protected function savePageHeader(
        Request $request,
        string $kodeHalaman,
        string $redirectRoute,
        string $pageLabel
    ): RedirectResponse {
        $validated = $request->validate([
            'judul_header'    => ['required', 'string', 'max:200'],
            'subjudul_header' => ['nullable', 'string', 'max:1000'],
        ], [
            'judul_header.required' => "Judul header halaman {$pageLabel} wajib diisi.",
            'judul_header.max'      => 'Judul header maksimal 200 karakter.',
            'subjudul_header.max'   => 'Subjudul header maksimal 1.000 karakter.',
        ]);

        HalamanHeader::updateOrCreate(
            ['kode_halaman' => $kodeHalaman],
            [
                'judul_header'    => trim($validated['judul_header']),
                'subjudul_header' => trim((string) ($validated['subjudul_header'] ?? '')),
            ]
        );

        return redirect()
            ->route($redirectRoute)
            ->with('success', "Header halaman {$pageLabel} berhasil diperbarui.");
    }

    /**
     * Buat slug unik untuk model target.
     *
     * @param  class-string<\Illuminate\Database\Eloquent\Model>  $modelClass
     */
    protected function makeUniqueSlug(
        string $modelClass,
        string $column,
        string $source,
        string $fallback,
        ?int $ignoreId = null
    ): string {
        $baseSlug = Str::slug($source) ?: $fallback;
        $slug = $baseSlug;
        $counter = 2;

        while (
            $modelClass::where($column, $slug)
                ->when($ignoreId, fn ($query) => $query->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    /**
     * Parsing parameter per_page dengan whitelist yang aman.
     */
    protected function resolvePerPage(Request $request, array $allowed = [10, 20, 50, 100], int $default = 10): int
    {
        $raw = $request->query('per_page');

        return is_scalar($raw) && in_array((int) $raw, $allowed, true)
            ? (int) $raw
            : $default;
    }
}
