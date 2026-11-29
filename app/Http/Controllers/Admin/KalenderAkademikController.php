<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\KalenderAkademik;
use App\Models\KategoriKegiatan;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class KalenderAkademikController extends Controller
{
    use ManagesPageHeader;

    /**
     * Tampilkan daftar agenda kalender akademik beserta filter & kategori.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';

        $rawKategori = $request->query('kategori');
        $kategori = is_scalar($rawKategori) && ctype_digit((string) $rawKategori)
            ? (int) $rawKategori
            : null;

        $rawWaktu = $request->query('waktu');
        $waktu = in_array($rawWaktu, ['upcoming', 'past'], true) ? (string) $rawWaktu : '';

        $perPage = $this->resolvePerPage($request);
        $today = Carbon::today()->toDateString();

        $kegiatans = KalenderAkademik::query()
            ->with('kategoriKegiatan')
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($sub) use ($escaped) {
                    $sub->where('nama_kegiatan', 'like', "%{$escaped}%")
                        ->orWhere('lokasi_kegiatan', 'like', "%{$escaped}%")
                        ->orWhere('deskripsi_kegiatan', 'like', "%{$escaped}%");
                });
            })
            ->when($kategori !== null, fn ($query) => $query->where('kategori_kegiatan_id', $kategori))
            ->when($waktu === 'upcoming', fn ($query) => $query->whereDate('tanggal_kegiatan', '>=', $today))
            ->when($waktu === 'past', fn ($query) => $query->whereDate('tanggal_kegiatan', '<', $today))
            ->orderBy('tanggal_kegiatan')
            ->orderBy('jam_mulai')
            ->paginate($perPage)
            ->withQueryString();

        $kategoris = KategoriKegiatan::withCount('kalenderAkademiks')
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('Admin/KalenderAkademik/Index', [
            'title'     => 'Kalender Akademik',
            'kegiatans' => $kegiatans,
            'kategoris' => $kategoris,
            'header'    => HalamanHeader::where('kode_halaman', 'kalender')->first(),
            'filters'   => [
                'search'   => $search,
                'kategori' => $kategori,
                'waktu'    => $waktu,
                'per_page' => $perPage,
            ],
            'stats' => [
                'total'    => KalenderAkademik::count(),
                'upcoming' => KalenderAkademik::whereDate('tanggal_kegiatan', '>=', $today)->count(),
                'past'     => KalenderAkademik::whereDate('tanggal_kegiatan', '<', $today)->count(),
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Kalender Akademik.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'kalender', 'admin.kalender-akademik', 'Kalender Akademik');
    }

    /**
     * Simpan agenda kegiatan baru.
     */
    public function store(Request $request)
    {
        $validated = $this->validateKegiatan($request);

        KalenderAkademik::create([
            'kategori_kegiatan_id' => $validated['kategori_kegiatan_id'],
            'nama_kegiatan'        => trim($validated['nama_kegiatan']),
            'tanggal_kegiatan'     => $validated['tanggal_kegiatan'],
            'jam_mulai'            => $validated['jam_mulai'],
            'jam_selesai'          => $validated['jam_selesai'],
            'lokasi_kegiatan'      => trim($validated['lokasi_kegiatan']),
            'deskripsi_kegiatan'   => trim($validated['deskripsi_kegiatan']),
        ]);

        return redirect()
            ->route('admin.kalender-akademik')
            ->with('success', 'Agenda kegiatan berhasil ditambahkan.');
    }

    /**
     * Perbarui agenda kegiatan yang sudah ada.
     */
    public function update(Request $request, KalenderAkademik $kalender)
    {
        $validated = $this->validateKegiatan($request);

        $kalender->update([
            'kategori_kegiatan_id' => $validated['kategori_kegiatan_id'],
            'nama_kegiatan'        => trim($validated['nama_kegiatan']),
            'tanggal_kegiatan'     => $validated['tanggal_kegiatan'],
            'jam_mulai'            => $validated['jam_mulai'],
            'jam_selesai'          => $validated['jam_selesai'],
            'lokasi_kegiatan'      => trim($validated['lokasi_kegiatan']),
            'deskripsi_kegiatan'   => trim($validated['deskripsi_kegiatan']),
        ]);

        return redirect()
            ->route('admin.kalender-akademik')
            ->with('success', 'Agenda kegiatan berhasil diperbarui.');
    }

    /**
     * Hapus agenda kegiatan.
     */
    public function destroy(KalenderAkademik $kalender)
    {
        $kalender->delete();

        return redirect()
            ->route('admin.kalender-akademik')
            ->with('success', 'Agenda kegiatan berhasil dihapus.');
    }

    /**
     * Tambahkan kategori kegiatan baru.
     */
    public function storeKategori(Request $request)
    {
        $request->merge([
            'nama_kategori' => trim((string) $request->input('nama_kategori', '')),
        ]);

        $validated = $request->validate([
            'nama_kategori' => ['required', 'string', 'max:100', 'unique:kategori_kegiatans,nama_kategori'],
        ], [
            'nama_kategori.required' => 'Nama kategori kegiatan wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Kategori kegiatan tersebut sudah ada.',
        ]);

        KategoriKegiatan::create([
            'nama_kategori' => $validated['nama_kategori'],
        ]);

        return back()->with('success', 'Kategori kegiatan berhasil ditambahkan.');
    }

    /**
     * Perbarui nama kategori kegiatan.
     */
    public function updateKategori(Request $request, KategoriKegiatan $kategori)
    {
        $request->merge([
            'nama_kategori' => trim((string) $request->input('nama_kategori', '')),
        ]);

        $validated = $request->validate([
            'nama_kategori' => [
                'required',
                'string',
                'max:100',
                Rule::unique('kategori_kegiatans', 'nama_kategori')->ignore($kategori->id),
            ],
        ], [
            'nama_kategori.required' => 'Nama kategori wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Kategori kegiatan tersebut sudah ada.',
        ]);

        $kategori->update([
            'nama_kategori' => $validated['nama_kategori'],
        ]);

        return back()->with('success', 'Kategori kegiatan berhasil diperbarui.');
    }

    /**
     * Hapus kategori kegiatan bila tidak dipakai.
     */
    public function destroyKategori(Request $request, KategoriKegiatan $kategori)
    {
        if ($kategori->kalenderAkademiks()->exists()) {
            $errorMessage = 'Kategori tidak dapat dihapus karena masih digunakan oleh agenda kegiatan.';

            if ($request->expectsJson()) {
                return response()->json(['message' => $errorMessage], 422);
            }

            return back()->with('error', $errorMessage);
        }

        $kategori->delete();

        return back()->with('success', 'Kategori kegiatan berhasil dihapus.');
    }

    private function validateKegiatan(Request $request): array
    {
        $request->merge([
            'jam_mulai'   => $this->normalizeTime((string) $request->input('jam_mulai', '')),
            'jam_selesai' => $this->normalizeTime((string) $request->input('jam_selesai', '')),
        ]);

        return $request->validate([
            'kategori_kegiatan_id' => ['required', 'integer', 'exists:kategori_kegiatans,id'],
            'nama_kegiatan'        => ['required', 'string', 'max:200'],
            'tanggal_kegiatan'     => ['required', 'date'],
            'jam_mulai'            => ['required', 'date_format:H:i'],
            'jam_selesai'          => ['required', 'date_format:H:i', 'after_or_equal:jam_mulai'],
            'lokasi_kegiatan'      => ['required', 'string', 'max:200'],
            'deskripsi_kegiatan'   => ['required', 'string', 'max:10000'],
        ], [
            'kategori_kegiatan_id.required' => 'Kategori kegiatan wajib dipilih.',
            'kategori_kegiatan_id.exists'   => 'Kategori kegiatan tidak valid.',
            'nama_kegiatan.required'        => 'Nama kegiatan wajib diisi.',
            'tanggal_kegiatan.required'     => 'Tanggal kegiatan wajib diisi.',
            'jam_mulai.required'            => 'Jam mulai wajib diisi.',
            'jam_mulai.date_format'         => 'Format jam mulai harus JJ:MM.',
            'jam_selesai.required'          => 'Jam selesai wajib diisi.',
            'jam_selesai.date_format'       => 'Format jam selesai harus JJ:MM.',
            'jam_selesai.after_or_equal'    => 'Jam selesai tidak boleh lebih awal dari jam mulai.',
            'lokasi_kegiatan.required'      => 'Lokasi kegiatan wajib diisi.',
            'deskripsi_kegiatan.required'   => 'Deskripsi kegiatan wajib diisi.',
        ]);
    }

    private function normalizeTime(string $raw): string
    {
        $trimmed = trim($raw);

        return preg_match('/^\d{2}:\d{2}:\d{2}$/', $trimmed)
            ? substr($trimmed, 0, 5)
            : $trimmed;
    }
}
