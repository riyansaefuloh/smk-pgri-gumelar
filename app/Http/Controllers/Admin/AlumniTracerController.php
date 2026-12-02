<?php

namespace App\Http\Controllers\Admin;

use App\Exports\AlumniTracerExport;
use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\AlumniTracer;
use App\Models\HalamanHeader;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class AlumniTracerController extends Controller
{
    use ManagesPageHeader;
    use ManagesPublicMedia;

    /**
     * Tampilkan data responden Tracer Study & moderasi testimoni alumni.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';
        $status = $request->query('status');
        $tahun = $request->query('tahun');
        $testimoni = $request->query('testimoni');
        $perPage = $this->resolvePerPage($request);

        $tracers = AlumniTracer::query()
            ->applyFilters($search, $status, $tahun, $testimoni)
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        $allRecords = AlumniTracer::select(['status_alumni', 'status_tampil_beranda'])->get();
        $countByStatus = function (string $target) use ($allRecords): int {
            return $allRecords->filter(
                fn ($row) => is_array($row->status_alumni) && in_array($target, $row->status_alumni, true)
            )->count();
        };

        $stats = [
            'total'          => $allRecords->count(),
            'bekerja'        => $countByStatus('Bekerja'),
            'kuliah'         => $countByStatus('Kuliah'),
            'wirausaha'      => $countByStatus('Wirausaha'),
            'mencari_kerja'  => $countByStatus('Mencari Kerja'),
            'tampil_beranda' => $allRecords->where('status_tampil_beranda', true)->count(),
        ];

        $tahunOptions = AlumniTracer::query()
            ->select('tahun_kelulusan')
            ->distinct()
            ->orderByDesc('tahun_kelulusan')
            ->pluck('tahun_kelulusan')
            ->filter()
            ->values();

        $testimoniHeader = HalamanHeader::where('kode_halaman', 'tracer_testimoni')->first()
            ?? new HalamanHeader([
                'kode_halaman'    => 'tracer_testimoni',
                'judul_header'    => '{Pengalaman} Mereka, {Inspirasi} untuk Kita',
                'subjudul_header' => 'Simak pengalaman alumni SMK PGRI Gumelar setelah lulus dan bagaimana pembelajaran di sekolah menjadi bekal untuk melangkah ke masa depan.',
            ]);

        return Inertia::render('Admin/AlumniTracer/Index', [
            'title'           => 'Respon & Testimoni',
            'tracers'         => $tracers,
            'stats'           => $stats,
            'tahunOptions'    => $tahunOptions,
            'header'          => HalamanHeader::where('kode_halaman', 'tracer')->first(),
            'testimoniHeader' => $testimoniHeader,
            'filters'         => [
                'search'    => $search,
                'status'    => is_string($status) ? $status : '',
                'tahun'     => is_string($tahun) ? $tahun : '',
                'testimoni' => is_string($testimoni) ? $testimoni : '',
                'per_page'  => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Tracer Study.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'tracer', 'admin.alumni-tracer', 'Tracer Study');
    }

    /**
     * Perbarui header & deskripsi seksi Testimoni Alumni di halaman publik Tracer Study.
     */
    public function updateTestimoniHeader(Request $request)
    {
        return $this->savePageHeader(
            $request,
            'tracer_testimoni',
            'admin.alumni-tracer',
            'Seksi Testimoni Tracer Study'
        );
    }

    /**
     * Toggle moderasi tampil/sembunyi testimoni alumni di Beranda publik.
     */
    public function toggleBeranda(AlumniTracer $alumniTracer)
    {
        if (! $alumniTracer->status_tampil_beranda && trim((string) $alumniTracer->isi_testimoni_alumni) === '') {
            return back()->with('error', 'Alumni ini belum mengisi testimoni sehingga tidak dapat ditampilkan di beranda.');
        }

        $nextState = ! $alumniTracer->status_tampil_beranda;
        $alumniTracer->update([
            'status_tampil_beranda' => $nextState,
        ]);

        $message = $nextState
            ? "Testimoni {$alumniTracer->nama_lengkap_alumni} disetujui untuk tampil di Beranda."
            : "Testimoni {$alumniTracer->nama_lengkap_alumni} disembunyikan dari Beranda.";

        return back()->with('success', $message);
    }

    /**
     * Ekspor data Tracer Study alumni ke Excel (.xlsx) untuk akreditasi.
     */
    public function exportExcel(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : null;
        $status = $request->query('status');
        $tahun = $request->query('tahun');
        $testimoni = $request->query('testimoni');

        $fileName = 'Tracer-Study-Alumni-SMK-PGRI-Gumelar-' . now()->format('Y-m-d') . '.xlsx';

        return Excel::download(
            new AlumniTracerExport($search, $status, $tahun, $testimoni),
            $fileName
        );
    }

    /**
     * Hapus data respon Tracer Study beserta foto profilnya.
     */
    public function destroy(AlumniTracer $alumniTracer)
    {
        $this->deletePublicPhoto($alumniTracer->foto_profil_alumni);
        $alumniTracer->delete();

        return back()->with('success', 'Data respon alumni berhasil dihapus.');
    }
}
