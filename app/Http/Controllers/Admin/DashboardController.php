<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // 1. Gelombang SPMB Aktif (untuk badge header & konteks SPMB)
        $activeGelombang = DB::table('spmb_gelombangs')
            ->where('status_gelombang_buka', true)
            ->orderByDesc('id')
            ->first(['id', 'nama_gelombang', 'tahun_ajaran', 'tanggal_buka', 'tanggal_tutup']);

        $latestGelombang = $activeGelombang ?: DB::table('spmb_gelombangs')
            ->orderByDesc('id')
            ->first(['id', 'nama_gelombang', 'tahun_ajaran', 'tanggal_buka', 'tanggal_tutup']);

        // 2. Agregasi SPMB Pendaftar (1 query GROUP BY)
        $spmbCounts = DB::table('spmb_pendaftars')
            ->select('status_pendaftaran', DB::raw('COUNT(*) as total'))
            ->groupBy('status_pendaftaran')
            ->pluck('total', 'status_pendaftaran');

        $spmbTotal = (int) $spmbCounts->sum();
        $spmbPending = (int) ($spmbCounts['menunggu_verifikasi'] ?? 0) + (int) ($spmbCounts['perlu_perbaikan'] ?? 0);
        $spmbAccepted = (int) ($spmbCounts['diterima'] ?? 0);

        // 4 Pendaftar SPMB terbaru (ringkas agar proporsional di 1366x768)
        $recentPendaftars = DB::table('spmb_pendaftars as p')
            ->leftJoin('spmb_gelombangs as g', 'g.id', '=', 'p.spmb_gelombang_id')
            ->orderByDesc('p.id')
            ->limit(4)
            ->get([
                'p.id',
                'p.nomor_registrasi',
                'p.nama_lengkap_siswa',
                'p.asal_sekolah_smp',
                'p.status_pendaftaran',
                'p.created_at',
                'g.nama_gelombang',
            ])
            ->map(function ($row) {
                return [
                    'id'                 => $row->id,
                    'nomor_registrasi'   => $row->nomor_registrasi,
                    'nama_lengkap_siswa' => $row->nama_lengkap_siswa,
                    'asal_sekolah_smp'   => $row->asal_sekolah_smp,
                    'nama_gelombang'     => $row->nama_gelombang ?: 'Gelombang Umum',
                    'status_pendaftaran' => $row->status_pendaftaran,
                    'tanggal_daftar'     => $row->created_at
                        ? Carbon::parse($row->created_at)->locale('id')->translatedFormat('d M Y')
                        : '-',
                ];
            })
            ->values();

        // 3. Agregasi Tracer Study Alumni (multi-status safe & ringan)
        $tracerRows = DB::table('alumni_tracers')->get([
            'status_alumni',
            'isi_testimoni_alumni',
            'status_tampil_beranda',
        ]);

        $alumniTotal = $tracerRows->count();
        $testimoniApproved = 0;
        $testimoniPending = 0;

        $statusBuckets = [
            'Bekerja'       => 0,
            'Wirausaha'     => 0,
            'Kuliah'        => 0,
            'Mencari Kerja' => 0,
        ];

        foreach ($tracerRows as $row) {
            $hasTestimoni = is_string($row->isi_testimoni_alumni) && trim($row->isi_testimoni_alumni) !== '';
            if ($hasTestimoni) {
                if ((bool) $row->status_tampil_beranda) {
                    $testimoniApproved++;
                } else {
                    $testimoniPending++;
                }
            }

            $raw = trim((string) $row->status_alumni);
            if ($raw === '') {
                continue;
            }

            // Dukung baik string tunggal, JSON array, maupun koma multi-status
            $decoded = json_decode($raw, true);
            $parts = is_array($decoded)
                ? $decoded
                : array_map('trim', explode(',', $raw));

            foreach ($parts as $part) {
                $lower = mb_strtolower($part);
                if (str_contains($lower, 'bekerja') && ! str_contains($lower, 'belum')) {
                    $statusBuckets['Bekerja']++;
                } elseif (str_contains($lower, 'wirausaha') || str_contains($lower, 'usaha')) {
                    $statusBuckets['Wirausaha']++;
                } elseif (str_contains($lower, 'kuliah') || str_contains($lower, 'studi')) {
                    $statusBuckets['Kuliah']++;
                } elseif (str_contains($lower, 'mencari') || str_contains($lower, 'belum')) {
                    $statusBuckets['Mencari Kerja']++;
                }
            }
        }

        $alumniDistribution = collect($statusBuckets)->map(function ($count, $label) use ($alumniTotal) {
            return [
                'label'   => $label,
                'count'   => $count,
                'percent' => $alumniTotal > 0 ? (int) round(($count / $alumniTotal) * 100) : 0,
            ];
        })->values();

        $activePasskey = DB::table('kode_alumnis')
            ->orderByDesc('id')
            ->value('kode_validasi');

        // 4. Publikasi & Agenda Terdekat (Opsi A Revisi — tab Berita & Kalender)
        $beritaPublished = (int) DB::table('beritas')->where('status_publikasi', true)->count();
        $beritaTotal = (int) DB::table('beritas')->count();
        $unduhanTotal = (int) DB::table('unduhan_publiks')->count();

        $recentBeritas = DB::table('beritas')
            ->orderByDesc('tanggal_publikasi')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'judul_berita', 'tanggal_publikasi', 'status_publikasi'])
            ->map(fn ($b) => [
                'id'               => $b->id,
                'judul'            => $b->judul_berita,
                'tanggal'          => $b->tanggal_publikasi
                    ? Carbon::parse($b->tanggal_publikasi)->locale('id')->translatedFormat('d M Y')
                    : '-',
                'status_publikasi' => (bool) $b->status_publikasi,
            ])
            ->values();

        $today = Carbon::today()->toDateString();
        $upcomingAgendas = DB::table('kalender_akademiks')
            ->whereDate('tanggal_kegiatan', '>=', $today)
            ->orderBy('tanggal_kegiatan')
            ->limit(3)
            ->get(['id', 'nama_kegiatan', 'tanggal_kegiatan', 'lokasi_kegiatan'])
            ->map(fn ($k) => [
                'id'      => $k->id,
                'nama'    => $k->nama_kegiatan,
                'tanggal' => $k->tanggal_kegiatan
                    ? Carbon::parse($k->tanggal_kegiatan)->locale('id')->translatedFormat('d M Y')
                    : '-',
                'lokasi'  => $k->lokasi_kegiatan ?: 'Lingkungan SMK PGRI Gumelar',
            ])
            ->values();

        // Fallback jika belum ada agenda mendatang: tampilkan 3 agenda terbaru yang ada
        if ($upcomingAgendas->isEmpty()) {
            $upcomingAgendas = DB::table('kalender_akademiks')
                ->orderByDesc('tanggal_kegiatan')
                ->limit(3)
                ->get(['id', 'nama_kegiatan', 'tanggal_kegiatan', 'lokasi_kegiatan'])
                ->map(fn ($k) => [
                    'id'      => $k->id,
                    'nama'    => $k->nama_kegiatan,
                    'tanggal' => $k->tanggal_kegiatan
                        ? Carbon::parse($k->tanggal_kegiatan)->translatedFormat('d M Y')
                        : '-',
                    'lokasi'  => $k->lokasi_kegiatan ?: 'Lingkungan SMK PGRI Gumelar',
                ])
                ->values();
        }

        // 5. Data Master & Status Kesiapan 6 Pilar Konten (ringan: count/exists saja)
        $guruCount = (int) DB::table('gurus')->count();
        $sarprasCount = (int) DB::table('sarpras')->count();
        $mitraCount = (int) DB::table('mitra_dudis')->count();
        $lokerAktifCount = (int) DB::table('lowongan_kerjas')->where('status_aktif', true)->count();
        $kalenderCount = (int) DB::table('kalender_akademiks')->count();
        $programCount = (int) DB::table('program_keahlians')->count();
        $tefaBengkelExists = DB::table('tefa_bengkels')->exists();
        $tefaKaryaCount = (int) DB::table('tefa_karyas')->count();

        $hasBeranda = DB::table('berandas')->exists();
        $hasTentang = DB::table('tentang_sekolahs')->exists();
        $hasSejarah = DB::table('sejarah_sekolahs')->exists();
        $hasStruktur = DB::table('struktur_organisasis')->exists();

        $profilFilled = ($hasBeranda ? 1 : 0) + ($hasTentang ? 1 : 0) + ($hasSejarah ? 1 : 0) + ($hasStruktur ? 1 : 0);
        $profilStatus = $profilFilled === 4 ? 'complete' : ($profilFilled > 0 ? 'partial' : 'empty');

        $guruSarprasStatus = ($guruCount > 0 && $sarprasCount > 0)
            ? 'complete'
            : (($guruCount > 0 || $sarprasCount > 0) ? 'partial' : 'empty');

        $spmbStatus = $activeGelombang ? 'complete' : ($latestGelombang ? 'partial' : 'empty');

        $academicFilled = ($programCount > 0 ? 1 : 0) + ($beritaPublished > 0 ? 1 : 0) + ($kalenderCount > 0 ? 1 : 0);
        $academicStatus = $academicFilled === 3 ? 'complete' : ($academicFilled > 0 ? 'partial' : 'empty');

        $tefaStatus = ($tefaBengkelExists && $tefaKaryaCount > 0)
            ? 'complete'
            : (($tefaBengkelExists || $tefaKaryaCount > 0) ? 'partial' : 'empty');

        $bkkStatus = ($mitraCount > 0 && $lokerAktifCount > 0)
            ? 'complete'
            : (($mitraCount > 0 || $lokerAktifCount > 0) ? 'partial' : 'empty');

        $readinessPillars = [
            [
                'key'    => 'profil',
                'name'   => 'Profil, Visi-Misi & Sejarah',
                'detail' => "{$profilFilled}/4 bagian profil terisi",
                'status' => $profilStatus,
                'href'   => $hasSejarah ? '/admin/tentang-sekolah' : '/admin/sejarah-sekolah',
            ],
            [
                'key'    => 'guru',
                'name'   => 'Direktori Guru & Sarpras',
                'detail' => "{$guruCount} guru/GTK • {$sarprasCount} fasilitas",
                'status' => $guruSarprasStatus,
                'href'   => $guruCount === 0 ? '/admin/guru' : '/admin/sarpras',
            ],
            [
                'key'    => 'spmb',
                'name'   => 'SPMB Online',
                'detail' => $activeGelombang
                    ? "{$activeGelombang->nama_gelombang} aktif • {$spmbTotal} pendaftar"
                    : 'Belum ada gelombang aktif',
                'status' => $spmbStatus,
                'href'   => '/admin/spmb-gelombang',
            ],
            [
                'key'    => 'academic',
                'name'   => 'Academic Hub & Kalender',
                'detail' => "{$beritaPublished} berita • {$kalenderCount} agenda • {$unduhanTotal} unduhan",
                'status' => $academicStatus,
                'href'   => $kalenderCount === 0 ? '/admin/kalender-akademik' : '/admin/berita',
            ],
            [
                'key'    => 'tefa',
                'name'   => 'Bengkel TEFA & Karya TSM',
                'detail' => ($tefaBengkelExists ? 'Profil bengkel siap' : 'Profil belum diisi') . " • {$tefaKaryaCount} karya",
                'status' => $tefaStatus,
                'href'   => $tefaKaryaCount === 0 ? '/admin/tefa-karya' : '/admin/tefa-bengkel',
            ],
            [
                'key'    => 'bkk',
                'name'   => 'BKK & Mitra Industri',
                'detail' => "{$mitraCount} mitra DUDI • {$lokerAktifCount} loker aktif",
                'status' => $bkkStatus,
                'href'   => $mitraCount === 0 ? '/admin/mitra-dudi' : '/admin/lowongan-kerja',
            ],
        ];

        // 6. Peringatan Operasional Produksi (hanya kejadian operasional nyata, bukan cek tabel kosong develop)
        $actionItems = [];
        if ($spmbPending > 0) {
            $actionItems[] = [
                'label' => "{$spmbPending} SPMB Menunggu",
                'href'  => '/admin/spmb-pendaftar',
            ];
        }
        if ($testimoniPending > 0) {
            $actionItems[] = [
                'label' => "{$testimoniPending} Testimoni Alumni",
                'href'  => '/admin/alumni-tracer',
            ];
        }
        if ($activeGelombang && ! empty($activeGelombang->tanggal_tutup)) {
            $closeDate = Carbon::parse($activeGelombang->tanggal_tutup)->startOfDay();
            $todayStart = Carbon::today();
            $daysLeft = $todayStart->diffInDays($closeDate, false);
            if ($daysLeft < 0) {
                $actionItems[] = [
                    'label' => 'Gelombang Lewat Batas',
                    'href'  => '/admin/spmb-gelombang',
                ];
            } elseif ($daysLeft <= 7) {
                $actionItems[] = [
                    'label' => 'Gelombang Hampir Tutup',
                    'href'  => '/admin/spmb-gelombang',
                ];
            }
        }
        $lokerExpired = (int) DB::table('lowongan_kerjas')
            ->where('status_aktif', true)
            ->whereNotNull('batas_akhir_lamaran')
            ->whereDate('batas_akhir_lamaran', '<', $today)
            ->count();
        if ($lokerExpired > 0) {
            $actionItems[] = [
                'label' => "{$lokerExpired} Loker BKK Expired",
                'href'  => '/admin/lowongan-kerja',
            ];
        }

        // 7. Analitik Kunjungan Website Publik Internal (Akumulasi Keseluruhan + Hari Ini)
        $analytics = $this->buildAnalyticsSummary($spmbTotal, $alumniTotal, 5);

        return Inertia::render('Admin/Dashboard', [
            'activeGelombang' => $activeGelombang ? [
                'nama'         => $activeGelombang->nama_gelombang,
                'tahun_ajaran' => $activeGelombang->tahun_ajaran,
            ] : null,
            'kpis' => [
                'spmb_total'         => $spmbTotal,
                'spmb_pending'       => $spmbPending,
                'spmb_accepted'      => $spmbAccepted,
                'alumni_total'       => $alumniTotal,
                'testimoni_approved' => $testimoniApproved,
                'testimoni_pending'  => $testimoniPending,
                'berita_published'   => $beritaPublished,
                'berita_total'       => $beritaTotal,
                'unduhan_total'      => $unduhanTotal,
                'guru_total'         => $guruCount,
                'mitra_total'        => $mitraCount,
                'loker_aktif'        => $lokerAktifCount,
            ],
            'actionItems'        => $actionItems,
            'recentPendaftars'   => $recentPendaftars,
            'alumniDistribution' => $alumniDistribution,
            'activePasskey'      => $activePasskey,
            'recentBeritas'      => $recentBeritas,
            'upcomingAgendas'    => $upcomingAgendas,
            'readinessPillars'   => $readinessPillars,
            'analytics'          => $analytics,
        ]);
    }

    private function buildAnalyticsSummary(int $spmbSubmitted, int $tracerSubmitted, int $topPagesLimit = 5): array
    {
        $today = Carbon::today()->toDateString();

        $analytics = [
            'total_tayangan'    => 0,
            'pengunjung_unik'   => 0,
            'tayangan_hari_ini' => 0,
            'mobile_visitors'   => 0,
            'desktop_visitors'  => 0,
            'mobile_percent'    => 0,
            'desktop_percent'   => 0,
            'top_pages'         => [],
            'funnel'            => [
                'spmb_info_visitors'    => 0,
                'spmb_form_visitors'    => 0,
                'spmb_submitted'        => $spmbSubmitted,
                'spmb_conversion_pct'   => null,
                'tracer_visitors'       => 0,
                'tracer_submitted'      => $tracerSubmitted,
                'tracer_conversion_pct' => null,
            ],
        ];

        if (! Schema::hasTable('kunjungan_halamans')) {
            return $analytics;
        }

        $summary = DB::table('kunjungan_halamans')
            ->selectRaw('COALESCE(SUM(hits), 0) as total_tayangan, COUNT(DISTINCT visitor_hash) as pengunjung_unik')
            ->first();

        $totalTayangan = (int) ($summary->total_tayangan ?? 0);
        $pengunjungUnik = (int) ($summary->pengunjung_unik ?? 0);
        $tayanganHariIni = (int) DB::table('kunjungan_halamans')
            ->where('tanggal', $today)
            ->sum('hits');

        // Proporsi perangkat (berdasarkan pengunjung unik keseluruhan)
        $deviceRows = DB::table('kunjungan_halamans')
            ->select('device_type', DB::raw('COUNT(DISTINCT visitor_hash) as total'))
            ->groupBy('device_type')
            ->pluck('total', 'device_type');

        $mobileVisitors = (int) ($deviceRows['mobile'] ?? 0);
        $desktopVisitors = (int) ($deviceRows['desktop'] ?? 0);
        $totalDeviceVisitors = $mobileVisitors + $desktopVisitors;
        $mobilePercent = $totalDeviceVisitors > 0 ? (int) round(($mobileVisitors / $totalDeviceVisitors) * 100) : 0;
        $desktopPercent = $totalDeviceVisitors > 0 ? max(0, 100 - $mobilePercent) : 0;

        // Halaman publik terpopuler (keseluruhan)
        $topPagesRaw = DB::table('kunjungan_halamans')
            ->select(
                'path',
                DB::raw('SUM(hits) as total_hits'),
                DB::raw('COUNT(DISTINCT visitor_hash) as unique_visitors')
            )
            ->groupBy('path')
            ->orderByDesc('total_hits')
            ->limit($topPagesLimit)
            ->get();

        $maxPageHits = (int) ($topPagesRaw->first()->total_hits ?? 0);
        $topPages = $topPagesRaw->map(function ($row) use ($maxPageHits) {
            $hits = (int) $row->total_hits;

            return [
                'path'            => $row->path,
                'label'           => $this->resolvePublicPageLabel((string) $row->path),
                'hits'            => $hits,
                'unique_visitors' => (int) $row->unique_visitors,
                'percent'         => $maxPageHits > 0 ? (int) round(($hits / $maxPageHits) * 100) : 0,
            ];
        })->values()->all();

        // Funnel efektivitas formulir digital (SPMB & Tracer Study)
        $funnelPaths = DB::table('kunjungan_halamans')
            ->whereIn('path', ['/spmb', '/spmb/daftar', '/tracer-study'])
            ->select('path', DB::raw('COUNT(DISTINCT visitor_hash) as unique_visitors'))
            ->groupBy('path')
            ->pluck('unique_visitors', 'path');

        $spmbInfoVisitors = (int) ($funnelPaths['/spmb'] ?? 0);
        $spmbFormVisitors = (int) ($funnelPaths['/spmb/daftar'] ?? 0);
        $tracerVisitors = (int) ($funnelPaths['/tracer-study'] ?? 0);

        return [
            'total_tayangan'    => $totalTayangan,
            'pengunjung_unik'   => $pengunjungUnik,
            'tayangan_hari_ini' => $tayanganHariIni,
            'mobile_visitors'   => $mobileVisitors,
            'desktop_visitors'  => $desktopVisitors,
            'mobile_percent'    => $mobilePercent,
            'desktop_percent'   => $desktopPercent,
            'top_pages'         => $topPages,
            'funnel'            => [
                'spmb_info_visitors'    => $spmbInfoVisitors,
                'spmb_form_visitors'    => $spmbFormVisitors,
                'spmb_submitted'        => $spmbSubmitted,
                'spmb_conversion_pct'   => $spmbFormVisitors > 0
                    ? min(100, (int) round(($spmbSubmitted / $spmbFormVisitors) * 100))
                    : null,
                'tracer_visitors'       => $tracerVisitors,
                'tracer_submitted'      => $tracerSubmitted,
                'tracer_conversion_pct' => $tracerVisitors > 0
                    ? min(100, (int) round(($tracerSubmitted / $tracerVisitors) * 100))
                    : null,
            ],
        ];
    }

    private function resolvePublicPageLabel(string $path): string
    {
        $map = [
            '/'                => 'Beranda',
            '/profil/tentang'  => 'Tentang Sekolah',
            '/profil/sejarah'  => 'Sejarah Sekolah',
            '/profil/struktur' => 'Struktur Organisasi',
            '/profil/guru'     => 'Direktori Guru & Staf',
            '/profil/sarpras'  => 'Sarana & Prasarana',
            '/jurusan'         => 'Program Keahlian TSM',
            '/mapel-pilihan'   => 'Mata Pelajaran Pilihan',
            '/ekstrakurikuler' => 'Ekstrakurikuler & OSIS',
            '/berita'          => 'Berita & Pengumuman',
            '/kalender'        => 'Kalender Akademik',
            '/unduhan'         => 'Pusat Unduhan',
            '/tefa'            => 'Bengkel TEFA',
            '/karya'           => 'Karya & Inovasi Siswa',
            '/bkk'             => 'Job Center & BKK',
            '/spmb'            => 'Info SPMB Online',
            '/spmb/daftar'     => 'Formulir Pendaftaran SPMB',
            '/spmb/cek-status' => 'Cek Status SPMB',
            '/tracer-study'    => 'Tracer Study Alumni',
        ];

        if (isset($map[$path])) {
            return $map[$path];
        }

        if (str_starts_with($path, '/berita/')) {
            return 'Artikel Berita';
        }

        if (str_starts_with($path, '/spmb/sukses/')) {
            return 'Konfirmasi Pendaftaran SPMB';
        }

        return $path;
    }
}
