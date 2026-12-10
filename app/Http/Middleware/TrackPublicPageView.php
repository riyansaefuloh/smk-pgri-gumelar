<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class TrackPublicPageView
{
    /**
     * Alias path publik agar statistik halaman tetap rapi dan tidak terpecah.
     */
    private const PATH_ALIASES = [
        '/akademik/jurusan'       => '/jurusan',
        '/akademik/mapel-pilihan' => '/mapel-pilihan',
        '/akademik/kesiswaan'     => '/ekstrakurikuler',
        '/kesiswaan'              => '/ekstrakurikuler',
        '/akademik/berita'        => '/berita',
        '/akademik/kalender'      => '/kalender',
        '/akademik/unduhan'       => '/unduhan',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! $this->shouldTrack($request, $response)) {
            return $response;
        }

        try {
            $today = now()->toDateString();
            $now = now();
            $path = $this->normalizePath($request->path());
            $ua = (string) $request->userAgent();
            $deviceType = preg_match('/Mobile|Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i', $ua)
                ? 'mobile'
                : 'desktop';

            $visitorHash = substr(
                hash_hmac(
                    'sha256',
                    ($request->ip() ?: 'unknown') . '|' . $ua . '|' . $today,
                    (string) config('app.key')
                ),
                0,
                16
            );

            $updated = DB::table('kunjungan_halamans')
                ->where('tanggal', $today)
                ->where('path', $path)
                ->where('visitor_hash', $visitorHash)
                ->update([
                    'hits'        => DB::raw('hits + 1'),
                    'device_type' => $deviceType,
                    'updated_at'  => $now,
                ]);

            if ($updated === 0) {
                DB::table('kunjungan_halamans')->insertOrIgnore([
                    'tanggal'      => $today,
                    'path'         => $path,
                    'visitor_hash' => $visitorHash,
                    'device_type'  => $deviceType,
                    'hits'         => 1,
                    'created_at'   => $now,
                    'updated_at'   => $now,
                ]);
            }
        } catch (\Throwable) {
            // Pencatatan analitik tidak boleh mengganggu akses pengunjung ke halaman publik
        }

        return $response;
    }

    private function shouldTrack(Request $request, Response $response): bool
    {
        if (! $request->isMethod('GET') || $response->getStatusCode() !== 200) {
            return false;
        }

        // Abaikan partial reload Inertia atau request JSON non-Inertia
        if ($request->header('X-Inertia-Partial-Data')) {
            return false;
        }
        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return false;
        }

        // Abaikan panel admin, autentikasi, unduhan file, dan aset sistem
        if ($request->is(
            'admin',
            'admin/*',
            'dashboard',
            'login',
            'logout',
            'register',
            'profile',
            'forgot-password',
            'reset-password',
            'reset-password/*',
            'confirm-password',
            'verify-email',
            'verify-email/*',
            'up',
            'storage/*',
            'build/*',
            'docs/*',
            'spmb/unduh-brosur',
            'spmb/bukti/*',
            'unduhan/*/download',
            'api/*',
            'sanctum/*'
        )) {
            return false;
        }

        $ua = trim((string) $request->userAgent());
        if ($ua === '') {
            return false;
        }

        // Abaikan crawler/bot otomatis
        if (preg_match('/bot|crawl|spider|slurp|mediapartners|facebookexternalhit|^WhatsApp\/|telegrambot|curl|wget|python-requests|headless|lighthouse|postman|insomnia/i', $ua)) {
            return false;
        }

        return true;
    }

    private function normalizePath(string $rawPath): string
    {
        $path = '/' . ltrim($rawPath, '/');
        if ($path !== '/') {
            $path = rtrim($path, '/');
        }

        if (isset(self::PATH_ALIASES[$path])) {
            $path = self::PATH_ALIASES[$path];
        }

        return mb_substr($path, 0, 191);
    }
}

