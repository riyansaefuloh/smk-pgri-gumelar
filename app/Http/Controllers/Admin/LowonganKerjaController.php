<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\LowonganKerja;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LowonganKerjaController extends Controller
{
    use ManagesPageHeader;

    /**
     * Tampilkan daftar papan lowongan kerja BKK beserta pencarian, filter, dan pagination.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';

        $rawStatus = $request->query('status');
        $status = in_array($rawStatus, ['aktif', 'nonaktif'], true) ? $rawStatus : 'semua';

        $rawTipe = $request->query('tipe');
        $tipe = is_string($rawTipe) ? mb_substr(trim($rawTipe), 0, 100) : '';

        $allowedPerPage = [10, 20, 50, 100];
        $rawPerPage = $request->query('per_page');
        $perPage = is_scalar($rawPerPage) && in_array((int) $rawPerPage, $allowedPerPage, true)
            ? (int) $rawPerPage
            : 10;

        $lowongans = LowonganKerja::query()
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($sub) use ($escaped) {
                    $sub->where('posisi_pekerjaan', 'like', "%{$escaped}%")
                        ->orWhere('nama_perusahaan_mitra', 'like', "%{$escaped}%")
                        ->orWhere('lokasi_penempatan', 'like', "%{$escaped}%")
                        ->orWhere('pendidikan_minimal', 'like', "%{$escaped}%");
                });
            })
            ->when($status === 'aktif', fn ($query) => $query->where('status_aktif', true))
            ->when($status === 'nonaktif', fn ($query) => $query->where('status_aktif', false))
            ->when($tipe !== '', fn ($query) => $query->where('tipe_pekerjaan', $tipe))
            ->orderByDesc('status_aktif')
            ->orderBy('batas_akhir_lamaran')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/LowonganKerja/Index', [
            'title'        => 'Papan Lowongan Kerja',
            'lowongans'    => $lowongans,
            'header'       => HalamanHeader::where('kode_halaman', 'bkk')->first(),
            'statusCounts' => [
                'semua'    => LowonganKerja::count(),
                'aktif'    => LowonganKerja::where('status_aktif', true)->count(),
                'nonaktif' => LowonganKerja::where('status_aktif', false)->count(),
            ],
            'filters'      => [
                'search'   => $search,
                'status'   => $status,
                'tipe'     => $tipe,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui judul & subjudul header halaman publik Bursa Kerja Khusus (BKK).
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader(
            $request,
            'bkk',
            'admin.lowongan-kerja',
            'Papan Lowongan Kerja'
        );
    }

    /**
     * Simpan data lowongan kerja baru.
     */
    public function store(Request $request)
    {
        $validated = $this->validateLowongan($request);

        $slug = $this->makeUniqueSlug(
            LowonganKerja::class,
            'slug_lowongan',
            $validated['posisi_pekerjaan'] . '-' . $validated['nama_perusahaan_mitra'],
            'lowongan'
        );

        LowonganKerja::create([
            'posisi_pekerjaan'      => trim($validated['posisi_pekerjaan']),
            'slug_lowongan'         => $slug,
            'nama_perusahaan_mitra' => trim($validated['nama_perusahaan_mitra']),
            'lokasi_penempatan'     => trim($validated['lokasi_penempatan']),
            'tipe_pekerjaan'        => trim($validated['tipe_pekerjaan']),
            'pendidikan_minimal'    => trim($validated['pendidikan_minimal']),
            'batas_akhir_lamaran'   => $validated['batas_akhir_lamaran'],
            'deskripsi_pekerjaan'   => trim($validated['deskripsi_pekerjaan']),
            'link_pendaftaran'      => trim($validated['link_pendaftaran']),
            'status_aktif'          => (bool) ($validated['status_aktif'] ?? true),
        ]);

        return redirect()
            ->route('admin.lowongan-kerja')
            ->with('success', 'Lowongan kerja berhasil ditambahkan.');
    }

    /**
     * Perbarui data lowongan kerja yang sudah ada.
     */
    public function update(Request $request, LowonganKerja $lowongan)
    {
        $validated = $this->validateLowongan($request);

        $slug = $this->makeUniqueSlug(
            LowonganKerja::class,
            'slug_lowongan',
            $validated['posisi_pekerjaan'] . '-' . $validated['nama_perusahaan_mitra'],
            'lowongan',
            $lowongan->id
        );

        $lowongan->update([
            'posisi_pekerjaan'      => trim($validated['posisi_pekerjaan']),
            'slug_lowongan'         => $slug,
            'nama_perusahaan_mitra' => trim($validated['nama_perusahaan_mitra']),
            'lokasi_penempatan'     => trim($validated['lokasi_penempatan']),
            'tipe_pekerjaan'        => trim($validated['tipe_pekerjaan']),
            'pendidikan_minimal'    => trim($validated['pendidikan_minimal']),
            'batas_akhir_lamaran'   => $validated['batas_akhir_lamaran'],
            'deskripsi_pekerjaan'   => trim($validated['deskripsi_pekerjaan']),
            'link_pendaftaran'      => trim($validated['link_pendaftaran']),
            'status_aktif'          => (bool) ($validated['status_aktif'] ?? false),
        ]);

        return redirect()
            ->route('admin.lowongan-kerja')
            ->with('success', 'Data lowongan kerja berhasil diperbarui.');
    }

    /**
     * Ubah status aktif/nonaktif lowongan kerja.
     */
    public function toggleStatus(LowonganKerja $lowongan)
    {
        $lowongan->update([
            'status_aktif' => ! $lowongan->status_aktif,
        ]);

        return redirect()
            ->route('admin.lowongan-kerja')
            ->with('success', $lowongan->status_aktif
                ? 'Lowongan kerja diaktifkan.'
                : 'Lowongan kerja dinonaktifkan.');
    }

    /**
     * Hapus data lowongan kerja.
     */
    public function destroy(LowonganKerja $lowongan)
    {
        $lowongan->delete();

        return redirect()
            ->route('admin.lowongan-kerja')
            ->with('success', 'Data lowongan kerja berhasil dihapus.');
    }

    /**
     * Validasi input form lowongan kerja.
     */
    private function validateLowongan(Request $request): array
    {
        return $request->validate([
            'posisi_pekerjaan'      => ['required', 'string', 'max:200'],
            'nama_perusahaan_mitra' => ['required', 'string', 'max:200'],
            'lokasi_penempatan'     => ['required', 'string', 'max:200'],
            'tipe_pekerjaan'        => ['required', 'string', 'max:100'],
            'pendidikan_minimal'    => ['required', 'string', 'max:100'],
            'batas_akhir_lamaran'   => ['required', 'date'],
            'deskripsi_pekerjaan'   => ['required', 'string', 'max:10000'],
            'link_pendaftaran'      => ['required', 'url', 'max:500'],
            'status_aktif'          => ['nullable', 'boolean'],
        ], [
            'posisi_pekerjaan.required'      => 'Posisi pekerjaan wajib diisi.',
            'posisi_pekerjaan.max'           => 'Posisi pekerjaan maksimal 200 karakter.',
            'nama_perusahaan_mitra.required' => 'Nama perusahaan mitra wajib diisi.',
            'nama_perusahaan_mitra.max'      => 'Nama perusahaan mitra maksimal 200 karakter.',
            'lokasi_penempatan.required'     => 'Lokasi penempatan wajib diisi.',
            'lokasi_penempatan.max'          => 'Lokasi penempatan maksimal 200 karakter.',
            'tipe_pekerjaan.required'        => 'Tipe pekerjaan wajib dipilih.',
            'tipe_pekerjaan.max'             => 'Tipe pekerjaan maksimal 100 karakter.',
            'pendidikan_minimal.required'    => 'Pendidikan minimal wajib dipilih.',
            'pendidikan_minimal.max'         => 'Pendidikan minimal maksimal 100 karakter.',
            'batas_akhir_lamaran.required'   => 'Batas akhir lamaran wajib diisi.',
            'batas_akhir_lamaran.date'       => 'Format batas akhir lamaran tidak valid.',
            'deskripsi_pekerjaan.required'   => 'Deskripsi & kualifikasi pekerjaan wajib diisi.',
            'deskripsi_pekerjaan.max'        => 'Deskripsi pekerjaan maksimal 10.000 karakter.',
            'link_pendaftaran.required'      => 'Link pendaftaran wajib diisi.',
            'link_pendaftaran.url'           => 'Link pendaftaran harus berupa URL yang valid (diawali https:// atau http://).',
            'link_pendaftaran.max'           => 'Link pendaftaran maksimal 500 karakter.',
        ]);
    }
}
