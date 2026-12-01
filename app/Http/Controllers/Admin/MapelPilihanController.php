<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\MapelPilihan;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MapelPilihanController extends Controller
{
    use ManagesPageHeader, ManagesPublicMedia;

    /**
     * Tampilkan daftar Mata Pelajaran Pilihan.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';
        $rawStatus = $request->query('status');
        $status = in_array($rawStatus, ['aktif', 'nonaktif'], true) ? $rawStatus : 'semua';
        $perPage = $this->resolvePerPage($request);

        $mapels = MapelPilihan::query()
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($q) use ($escaped) {
                    $q->where('nama_mapel', 'like', "%{$escaped}%")
                      ->orWhere('deskripsi', 'like', "%{$escaped}%")
                      ->orWhere('prospek_karir', 'like', "%{$escaped}%");
                });
            })
            ->when($status === 'aktif', fn ($q) => $q->where('is_aktif', true))
            ->when($status === 'nonaktif', fn ($q) => $q->where('is_aktif', false))
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/MapelPilihan/Index', [
            'title'   => 'Mata Pelajaran Pilihan',
            'mapels'  => $mapels,
            'header'  => HalamanHeader::where('kode_halaman', 'mapel_pilihan')->first(),
            'filters' => [
                'search'   => $search,
                'status'   => $status,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Mata Pelajaran Pilihan.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'mapel_pilihan', 'admin.mapel-pilihan', 'Mata Pelajaran Pilihan');
    }

    /**
     * Simpan data Mata Pelajaran Pilihan baru.
     */
    public function store(Request $request)
    {
        $validated = $this->validateMapel($request);

        $fotoPath = $request->hasFile('foto_sampul')
            ? $this->storePublicPhoto($request->file('foto_sampul'), 'akademik/mapel-pilihan')
            : null;

        MapelPilihan::create([
            'nama_mapel'    => trim($validated['nama_mapel']),
            'deskripsi'     => trim($validated['deskripsi']),
            'materi'        => !empty($validated['materi']) ? trim($validated['materi']) : null,
            'prospek_karir' => !empty($validated['prospek_karir']) ? trim($validated['prospek_karir']) : null,
            'foto_sampul'   => $fotoPath,
            'urutan'        => (int) ($validated['urutan'] ?? 1),
            'is_aktif'      => (bool) ($validated['is_aktif'] ?? true),
        ]);

        return redirect()
            ->route('admin.mapel-pilihan')
            ->with('success', 'Mata pelajaran pilihan berhasil ditambahkan.');
    }

    /**
     * Perbarui data Mata Pelajaran Pilihan.
     */
    public function update(Request $request, MapelPilihan $mapelPilihan)
    {
        $validated = $this->validateMapel($request, $mapelPilihan->id);

        $fotoPath = $this->replacePublicPhoto(
            $request->file('foto_sampul'),
            'akademik/mapel-pilihan',
            $mapelPilihan->foto_sampul
        );

        $mapelPilihan->update([
            'nama_mapel'    => trim($validated['nama_mapel']),
            'deskripsi'     => trim($validated['deskripsi']),
            'materi'        => !empty($validated['materi']) ? trim($validated['materi']) : null,
            'prospek_karir' => !empty($validated['prospek_karir']) ? trim($validated['prospek_karir']) : null,
            'foto_sampul'   => $fotoPath,
            'urutan'        => (int) ($validated['urutan'] ?? 1),
            'is_aktif'      => (bool) ($validated['is_aktif'] ?? true),
        ]);

        return redirect()
            ->route('admin.mapel-pilihan')
            ->with('success', 'Mata pelajaran pilihan berhasil diperbarui.');
    }

    /**
     * Hapus data Mata Pelajaran Pilihan.
     */
    public function destroy(MapelPilihan $mapelPilihan)
    {
        $nama = $mapelPilihan->nama_mapel;
        $this->deletePublicPhoto($mapelPilihan->foto_sampul);
        $mapelPilihan->delete();

        return redirect()
            ->route('admin.mapel-pilihan')
            ->with('success', "Mata pelajaran pilihan '{$nama}' berhasil dihapus.");
    }

    /**
     * Toggle status aktif/nonaktif.
     */
    public function toggleStatus(MapelPilihan $mapelPilihan)
    {
        $mapelPilihan->update([
            'is_aktif' => !$mapelPilihan->is_aktif,
        ]);

        $statusLabel = $mapelPilihan->is_aktif ? 'diaktifkan' : 'dinonaktifkan';

        return redirect()
            ->route('admin.mapel-pilihan')
            ->with('success', "Status '{$mapelPilihan->nama_mapel}' berhasil {$statusLabel}.");
    }

    /**
     * Validasi input mapel pilihan.
     */
    protected function validateMapel(Request $request, ?int $id = null): array
    {
        return $request->validate([
            'nama_mapel'    => ['required', 'string', 'max:150'],
            'deskripsi'     => ['required', 'string', 'max:2000'],
            'materi'        => ['nullable', 'string', 'max:3000'],
            'prospek_karir' => ['nullable', 'string', 'max:1000'],
            'foto_sampul'   => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'urutan'        => ['nullable', 'integer', 'min:1', 'max:999'],
            'is_aktif'      => ['nullable', 'boolean'],
        ], [
            'nama_mapel.required' => 'Nama mata pelajaran wajib diisi.',
            'nama_mapel.max'      => 'Nama mata pelajaran maksimal 150 karakter.',
            'deskripsi.required'  => 'Deskripsi mata pelajaran wajib diisi.',
            'deskripsi.max'       => 'Deskripsi maksimal 2000 karakter.',
            'foto_sampul.image'   => 'File foto sampul harus berupa gambar.',
            'foto_sampul.mimes'   => 'Format foto harus JPG, PNG, atau WebP.',
            'foto_sampul.max'     => 'Ukuran foto maksimal 3 MB.',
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
