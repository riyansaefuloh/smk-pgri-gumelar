<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Berita;
use App\Models\HalamanHeader;
use App\Models\KalenderAkademik;
use App\Models\KategoriBerita;
use App\Models\KategoriKegiatan;
use App\Models\KategoriKesiswaan;
use App\Models\KegiatanKesiswaan;
use App\Models\MapelPilihan;
use App\Models\ProgramKeahlian;
use App\Models\UnduhanPublik;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AkademikController extends Controller
{
    /**
     * Program Keahlian (TBSM & lainnya)
     */
    public function jurusan()
    {
        $jurusan = ProgramKeahlian::orderBy('urutan_tampil')->get();
        $header = HalamanHeader::where('kode_halaman', 'jurusan')->first();

        return Inertia::render('Public/Akademik/Jurusan', [
            'jurusan' => $jurusan,
            'header'  => $header,
        ]);
    }

    /**
     * Mata Pelajaran Pilihan
     */
    public function mapelPilihan()
    {
        $mapel = MapelPilihan::where('is_aktif', true)
            ->orderBy('urutan')
            ->orderBy('id', 'asc')
            ->get();
        $header = HalamanHeader::where('kode_halaman', 'mapel_pilihan')->first();

        return Inertia::render('Public/Akademik/MapelPilihan', [
            'mapel'  => $mapel,
            'header' => $header,
        ]);
    }

    /**
     * Ekstrakulikuler & Kokulikuler (Kegiatan Kesiswaan & OSIS)
     */
    public function kesiswaan(Request $request)
    {
        $rawKategori = $request->query('kategori');
        $kategoriId = is_scalar($rawKategori) && ctype_digit((string) $rawKategori)
            ? (int) $rawKategori
            : null;

        $query = KegiatanKesiswaan::with('kategoriKesiswaan')
            ->where('is_aktif', true)
            ->orderBy('urutan')
            ->orderBy('id', 'asc');

        if ($kategoriId !== null) {
            $query->where('kategori_kesiswaan_id', $kategoriId);
        }

        $kegiatans = $query->get();
        $kategoris = KategoriKesiswaan::orderBy('nama_kategori')->get();
        $header = HalamanHeader::where('kode_halaman', 'kesiswaan')->first();

        return Inertia::render('Public/Akademik/Kesiswaan', [
            'kegiatans'      => $kegiatans,
            'kategoris'      => $kategoris,
            'header'         => $header,
            'kategori_aktif' => $kategoriId,
        ]);
    }

    /**
     * Berita & Pengumuman
     */
    public function berita(Request $request)
    {
        $rawSearch = $request->query('q');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';
        $rawKategori = $request->query('kategori');
        $kategoriSlug = is_string($rawKategori) ? trim($rawKategori) : '';

        $query = Berita::with('kategoriBerita')
            ->where('status_publikasi', true)
            ->orderByDesc('tanggal_publikasi')
            ->orderByDesc('id');

        if ($search !== '') {
            $escaped = addcslashes($search, '%_\\');
            $query->where(function ($q) use ($escaped) {
                $q->where('judul_berita', 'like', "%{$escaped}%")
                  ->orWhere('isi_konten_berita', 'like', "%{$escaped}%");
            });
        }

        if ($kategoriSlug !== '') {
            $query->whereHas('kategoriBerita', function ($q) use ($kategoriSlug) {
                $q->where('slug_kategori', $kategoriSlug);
            });
        }

        $beritas = $query->paginate(9)->withQueryString();
        $kategoris = KategoriBerita::orderBy('nama_kategori')->get();
        $header = HalamanHeader::where('kode_halaman', 'berita')->first();

        return Inertia::render('Public/Akademik/Berita', [
            'beritas'   => $beritas,
            'kategoris' => $kategoris,
            'header'    => $header,
            'filters'   => [
                'q'        => $search,
                'kategori' => $kategoriSlug,
            ],
        ]);
    }

    /**
     * Detail Berita & Pengumuman
     */
    public function beritaDetail($slug)
    {
        $berita = Berita::with('kategoriBerita')
            ->where('slug_berita', $slug)
            ->where('status_publikasi', true)
            ->firstOrFail();

        $beritaTerkait = Berita::with('kategoriBerita')
            ->where('id', '!=', $berita->id)
            ->where('status_publikasi', true)
            ->orderByDesc('tanggal_publikasi')
            ->take(3)
            ->get();

        return Inertia::render('Public/Akademik/BeritaDetail', [
            'berita'         => $berita,
            'berita_terkait' => $beritaTerkait,
        ]);
    }

    /**
     * Kalender Akademik & Agenda Kegiatan
     */
    public function kalender()
    {
        $kegiatans = KalenderAkademik::with('kategoriKegiatan')
            ->orderBy('tanggal_kegiatan', 'asc')
            ->get();
        $kategoris = KategoriKegiatan::all();
        $header = HalamanHeader::where('kode_halaman', 'kalender')->first();

        return Inertia::render('Public/Akademik/Kalender', [
            'kegiatans' => $kegiatans,
            'kategoris' => $kategoris,
            'header'    => $header,
        ]);
    }

    /**
     * Pusat Unduhan Dokumen Publik (Halaman Terpisah)
     */
    public function unduhan(Request $request)
    {
        $rawSearch = $request->query('q');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';
        $query = UnduhanPublik::orderByDesc('id');

        if ($search !== '') {
            $escaped = addcslashes($search, '%_\\');
            $query->where('nama_dokumen', 'like', "%{$escaped}%");
        }

        $unduhans = $query->get();
        $header = HalamanHeader::where('kode_halaman', 'unduhan')->first();

        return Inertia::render('Public/Akademik/Unduhan', [
            'unduhans' => $unduhans,
            'header'   => $header,
            'filters'  => [
                'q' => $search,
            ],
        ]);
    }

    /**
     * Download Berkas Unduhan
     */
    public function downloadUnduhan($id)
    {
        $unduhan = UnduhanPublik::findOrFail($id);

        if (empty($unduhan->file_dokumen_pdf)) {
            return back()->with('error', 'Berkas dokumen belum tersedia untuk diunduh.');
        }

        $path = $unduhan->file_dokumen_pdf;
        // Jika path berupa URL atau storage publik
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return redirect($path);
        }

        $cleanPath = ltrim(str_replace('/storage/', '', $path), '/');
        if (Storage::disk('public')->exists($cleanPath)) {
            $safeName = trim((string) preg_replace('/[\/\\\\:*?"<>|\r\n]+/', '-', (string) $unduhan->nama_dokumen)) ?: 'dokumen';
            if (!str_ends_with(strtolower($safeName), '.pdf')) {
                $safeName .= '.pdf';
            }

            return Storage::disk('public')->download($cleanPath, $safeName);
        }

        if (file_exists(public_path($path))) {
            return response()->download(public_path($path));
        }

        return back()->with('error', 'File dokumen tidak ditemukan di server.');
    }
}
