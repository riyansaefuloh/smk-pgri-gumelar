<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\MitraDudi;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MitraDudiController extends Controller
{
    use ManagesPageHeader;
    use ManagesPublicMedia;

    /**
     * Tampilkan daftar mitra industri (DUDI) beserta pencarian dan pagination.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';

        $allowedPerPage = [10, 20, 50, 100];
        $rawPerPage = $request->query('per_page');
        $perPage = is_scalar($rawPerPage) && in_array((int) $rawPerPage, $allowedPerPage, true)
            ? (int) $rawPerPage
            : 10;

        $mitras = MitraDudi::query()
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where('nama_mitra_industri', 'like', "%{$escaped}%");
            })
            ->orderBy('urutan_tampil')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/MitraDudi/Index', [
            'title'      => 'Mitra Industri (DUDI)',
            'mitras'     => $mitras,
            'header'     => HalamanHeader::where('kode_halaman', 'mitra')->first(),
            'totalMitra' => MitraDudi::count(),
            'filters'    => [
                'search'   => $search,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui judul & subjudul header halaman publik Mitra Industri (DUDI).
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader(
            $request,
            'mitra',
            'admin.mitra-dudi',
            'Mitra Industri (DUDI)'
        );
    }

    /**
     * Simpan data mitra industri (DUDI) baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_mitra_industri' => ['required', 'string', 'max:200'],
            'urutan_tampil'       => ['nullable', 'integer', 'min:0', 'max:9999'],
            'logo_mitra_industri' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'nama_mitra_industri.required' => 'Nama mitra industri wajib diisi.',
            'nama_mitra_industri.max'      => 'Nama mitra industri maksimal 200 karakter.',
            'urutan_tampil.integer'        => 'Urutan tampil harus berupa angka.',
            'logo_mitra_industri.required' => 'Logo mitra industri wajib diunggah.',
            'logo_mitra_industri.image'    => 'File logo harus berupa gambar.',
            'logo_mitra_industri.mimes'    => 'Format logo harus jpg, jpeg, png, atau webp.',
            'logo_mitra_industri.max'      => 'Ukuran logo maksimal 3 MB.',
        ]);

        $logoPath = $this->storePublicPhoto($request->file('logo_mitra_industri'), 'mitra/logo');

        MitraDudi::create([
            'nama_mitra_industri' => trim($validated['nama_mitra_industri']),
            'logo_mitra_industri' => $logoPath,
            'urutan_tampil'       => (int) ($validated['urutan_tampil'] ?? 0),
        ]);

        return redirect()
            ->route('admin.mitra-dudi')
            ->with('success', 'Mitra industri (DUDI) berhasil ditambahkan.');
    }

    /**
     * Perbarui data mitra industri (DUDI) yang sudah ada.
     */
    public function update(Request $request, MitraDudi $mitra)
    {
        $validated = $request->validate([
            'nama_mitra_industri' => ['required', 'string', 'max:200'],
            'urutan_tampil'       => ['nullable', 'integer', 'min:0', 'max:9999'],
            'logo_mitra_industri' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'nama_mitra_industri.required' => 'Nama mitra industri wajib diisi.',
            'nama_mitra_industri.max'      => 'Nama mitra industri maksimal 200 karakter.',
            'urutan_tampil.integer'        => 'Urutan tampil harus berupa angka.',
            'logo_mitra_industri.image'    => 'File logo harus berupa gambar.',
            'logo_mitra_industri.mimes'    => 'Format logo harus jpg, jpeg, png, atau webp.',
            'logo_mitra_industri.max'      => 'Ukuran logo maksimal 3 MB.',
        ]);

        $logoPath = $this->replacePublicPhoto(
            $request->file('logo_mitra_industri'),
            'mitra/logo',
            $mitra->logo_mitra_industri
        );

        $mitra->update([
            'nama_mitra_industri' => trim($validated['nama_mitra_industri']),
            'logo_mitra_industri' => $logoPath,
            'urutan_tampil'       => (int) ($validated['urutan_tampil'] ?? 0),
        ]);

        return redirect()
            ->route('admin.mitra-dudi')
            ->with('success', 'Data mitra industri (DUDI) berhasil diperbarui.');
    }

    /**
     * Hapus data mitra industri beserta file logonya.
     */
    public function destroy(MitraDudi $mitra)
    {
        $this->deletePublicPhoto($mitra->logo_mitra_industri);
        $mitra->delete();

        return redirect()
            ->route('admin.mitra-dudi')
            ->with('success', 'Data mitra industri (DUDI) berhasil dihapus.');
    }
}
