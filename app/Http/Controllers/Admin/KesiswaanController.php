<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\KategoriKesiswaan;
use App\Models\KegiatanKesiswaan;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class KesiswaanController extends Controller
{
    use ManagesPageHeader, ManagesPublicMedia;

    /**
     * Tampilkan daftar kegiatan kesiswaan dengan kategori dinamis, filter, dan pagination.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';

        $rawKategori = $request->query('kategori');
        $kategoriId = is_scalar($rawKategori) && ctype_digit((string) $rawKategori)
            ? (int) $rawKategori
            : null;

        $rawStatus = $request->query('status');
        $status = in_array($rawStatus, ['aktif', 'nonaktif'], true) ? $rawStatus : 'semua';
        $perPage = $this->resolvePerPage($request);

        $kegiatans = KegiatanKesiswaan::query()
            ->with('kategoriKesiswaan')
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($q) use ($escaped) {
                    $q->where('nama_kegiatan', 'like', "%{$escaped}%")
                      ->orWhere('deskripsi', 'like', "%{$escaped}%")
                      ->orWhere('jadwal_lokasi', 'like', "%{$escaped}%");
                });
            })
            ->when($kategoriId !== null, fn ($q) => $q->where('kategori_kesiswaan_id', $kategoriId))
            ->when($status === 'aktif', fn ($q) => $q->where('is_aktif', true))
            ->when($status === 'nonaktif', fn ($q) => $q->where('is_aktif', false))
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        $kategoris = KategoriKesiswaan::query()
            ->withCount('kegiatanKesiswaans')
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('Admin/Kesiswaan/Index', [
            'title'     => 'Ekstrakurikuler & OSIS',
            'kegiatans' => $kegiatans,
            'kategoris' => $kategoris,
            'header'    => HalamanHeader::where('kode_halaman', 'kesiswaan')->first(),
            'counts'    => [
                'total' => KegiatanKesiswaan::count(),
            ],
            'filters'   => [
                'search'   => $search,
                'kategori' => $kategoriId !== null ? (string) $kategoriId : 'semua',
                'status'   => $status,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Ekstrakurikuler & OSIS.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'kesiswaan', 'admin.kesiswaan', 'Ekstrakurikuler & OSIS');
    }

    /**
     * Simpan kegiatan kesiswaan baru.
     */
    public function store(Request $request)
    {
        $validated = $this->validateKegiatan($request);
        $kategori = KategoriKesiswaan::find($validated['kategori_kesiswaan_id']);

        $fotoPath = $request->hasFile('foto_sampul')
            ? $this->storePublicPhoto($request->file('foto_sampul'), 'akademik/kesiswaan')
            : null;

        KegiatanKesiswaan::create([
            'kategori_kesiswaan_id' => $validated['kategori_kesiswaan_id'],
            'kategori'              => $kategori ? Str::slug($kategori->nama_kategori) : 'ekstrakurikuler',
            'nama_kegiatan'         => trim($validated['nama_kegiatan']),
            'deskripsi'             => trim($validated['deskripsi']),
            'jadwal_lokasi'         => !empty($validated['jadwal_lokasi']) ? trim($validated['jadwal_lokasi']) : null,
            'foto_sampul'           => $fotoPath,
            'urutan'                => (int) ($validated['urutan'] ?? 1),
            'is_aktif'              => (bool) ($validated['is_aktif'] ?? true),
        ]);

        return redirect()
            ->route('admin.kesiswaan')
            ->with('success', 'Kegiatan kesiswaan berhasil ditambahkan.');
    }

    /**
     * Perbarui kegiatan kesiswaan.
     */
    public function update(Request $request, KegiatanKesiswaan $kegiatanKesiswaan)
    {
        $validated = $this->validateKegiatan($request, $kegiatanKesiswaan->id);
        $kategori = KategoriKesiswaan::find($validated['kategori_kesiswaan_id']);

        $fotoPath = $this->replacePublicPhoto(
            $request->file('foto_sampul'),
            'akademik/kesiswaan',
            $kegiatanKesiswaan->foto_sampul
        );

        $kegiatanKesiswaan->update([
            'kategori_kesiswaan_id' => $validated['kategori_kesiswaan_id'],
            'kategori'              => $kategori ? Str::slug($kategori->nama_kategori) : 'ekstrakurikuler',
            'nama_kegiatan'         => trim($validated['nama_kegiatan']),
            'deskripsi'             => trim($validated['deskripsi']),
            'jadwal_lokasi'         => !empty($validated['jadwal_lokasi']) ? trim($validated['jadwal_lokasi']) : null,
            'foto_sampul'           => $fotoPath,
            'urutan'                => (int) ($validated['urutan'] ?? 1),
            'is_aktif'              => (bool) ($validated['is_aktif'] ?? true),
        ]);

        return redirect()
            ->route('admin.kesiswaan')
            ->with('success', 'Kegiatan kesiswaan berhasil diperbarui.');
    }

    /**
     * Hapus kegiatan kesiswaan.
     */
    public function destroy(KegiatanKesiswaan $kegiatanKesiswaan)
    {
        $nama = $kegiatanKesiswaan->nama_kegiatan;
        $this->deletePublicPhoto($kegiatanKesiswaan->foto_sampul);
        $kegiatanKesiswaan->delete();

        return redirect()
            ->route('admin.kesiswaan')
            ->with('success', "Kegiatan '{$nama}' berhasil dihapus.");
    }

    /**
     * Toggle status aktif/nonaktif.
     */
    public function toggleStatus(KegiatanKesiswaan $kegiatanKesiswaan)
    {
        $kegiatanKesiswaan->update([
            'is_aktif' => !$kegiatanKesiswaan->is_aktif,
        ]);

        $statusLabel = $kegiatanKesiswaan->is_aktif ? 'diaktifkan' : 'dinonaktifkan';

        return redirect()
            ->route('admin.kesiswaan')
            ->with('success', "Status '{$kegiatanKesiswaan->nama_kegiatan}' berhasil {$statusLabel}.");
    }

    /**
     * Simpan kategori baru untuk kesiswaan.
     */
    public function storeKategori(Request $request)
    {
        $validated = $request->validate([
            'nama_kategori' => ['required', 'string', 'max:100', 'unique:kategori_kesiswaans,nama_kategori'],
        ], [
            'nama_kategori.required' => 'Nama kategori wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Nama kategori tersebut sudah terdaftar.',
        ]);

        $nama = trim($validated['nama_kategori']);

        KategoriKesiswaan::create([
            'nama_kategori' => $nama,
            'slug_kategori' => $this->generateUniqueSlug($nama),
        ]);

        return back()->with('success', 'Kategori kesiswaan berhasil ditambahkan.');
    }

    /**
     * Perbarui nama kategori kesiswaan.
     */
    public function updateKategori(Request $request, KategoriKesiswaan $kategori)
    {
        $validated = $request->validate([
            'nama_kategori' => [
                'required',
                'string',
                'max:100',
                Rule::unique('kategori_kesiswaans', 'nama_kategori')->ignore($kategori->id),
            ],
        ], [
            'nama_kategori.required' => 'Nama kategori wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Nama kategori tersebut sudah terdaftar.',
        ]);

        $nama = trim($validated['nama_kategori']);

        $kategori->update([
            'nama_kategori' => $nama,
            'slug_kategori' => $this->generateUniqueSlug($nama, $kategori->id),
        ]);

        return back()->with('success', 'Nama kategori kesiswaan berhasil diperbarui.');
    }

    /**
     * Hapus kategori kesiswaan bila belum digunakan oleh kegiatan mana pun.
     */
    public function destroyKategori(KategoriKesiswaan $kategori)
    {
        if ($kategori->kegiatanKesiswaans()->exists()) {
            return back()->with('error', 'Kategori tidak dapat dihapus karena masih digunakan oleh kegiatan.');
        }

        $kategori->delete();

        return back()->with('success', 'Kategori kesiswaan berhasil dihapus.');
    }

    /**
     * Helper slug unik kategori.
     */
    private function generateUniqueSlug(string $source, ?int $ignoreId = null): string
    {
        $base = Str::slug($source) ?: 'kategori-kesiswaan';
        $slug = $base;
        $counter = 2;

        while (
            KategoriKesiswaan::query()
                ->where('slug_kategori', $slug)
                ->when($ignoreId !== null, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    /**
     * Validasi input kegiatan kesiswaan.
     */
    protected function validateKegiatan(Request $request, ?int $id = null): array
    {
        return $request->validate([
            'kategori_kesiswaan_id' => ['required', 'exists:kategori_kesiswaans,id'],
            'nama_kegiatan'         => ['required', 'string', 'max:150'],
            'deskripsi'             => ['required', 'string', 'max:2000'],
            'jadwal_lokasi'         => ['nullable', 'string', 'max:150'],
            'foto_sampul'           => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'urutan'                => ['nullable', 'integer', 'min:1', 'max:999'],
            'is_aktif'              => ['nullable', 'boolean'],
        ], [
            'kategori_kesiswaan_id.required' => 'Kategori kegiatan wajib dipilih.',
            'kategori_kesiswaan_id.exists'   => 'Kategori yang dipilih tidak valid.',
            'nama_kegiatan.required'         => 'Nama kegiatan wajib diisi.',
            'nama_kegiatan.max'              => 'Nama kegiatan maksimal 150 karakter.',
            'deskripsi.required'             => 'Deskripsi kegiatan wajib diisi.',
            'deskripsi.max'                  => 'Deskripsi maksimal 2000 karakter.',
            'foto_sampul.image'              => 'File foto kegiatan harus berupa gambar.',
            'foto_sampul.mimes'              => 'Format foto harus JPG, PNG, atau WebP.',
            'foto_sampul.max'                => 'Ukuran foto maksimal 3 MB.',
        ]);
    }

    /**
     * Helper ukuran halaman (pagination).
     */
    protected function resolvePerPage(Request $request): int
    {
        $raw = (int) $request->query('per_page', 10);
        return in_array($raw, [10, 20, 50, 100], true) ? $raw : 10;
    }
}
