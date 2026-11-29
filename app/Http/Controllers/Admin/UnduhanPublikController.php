<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\UnduhanPublik;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UnduhanPublikController extends Controller
{
    use ManagesPageHeader;
    use ManagesPublicMedia;

    /**
     * Tampilkan daftar dokumen Pusat Unduhan.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';
        $perPage = $this->resolvePerPage($request);

        $unduhans = UnduhanPublik::query()
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where('nama_dokumen', 'like', "%{$escaped}%");
            })
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return Inertia::render('Admin/Unduhan/Index', [
            'title'    => 'Pusat Unduhan',
            'unduhans' => $unduhans,
            'header'   => HalamanHeader::where('kode_halaman', 'unduhan')->first(),
            'filters'  => [
                'search'   => $search,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Pusat Unduhan.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'unduhan', 'admin.unduhan', 'Pusat Unduhan');
    }

    /**
     * Simpan dokumen PDF baru ke Pusat Unduhan.
     */
    public function store(Request $request)
    {
        $validated = $this->validateDokumen($request, true);
        $pdfPath = $this->storePublicPhoto($request->file('file_dokumen_pdf'), 'akademik/unduhan');

        UnduhanPublik::create([
            'nama_dokumen'     => trim($validated['nama_dokumen']),
            'file_dokumen_pdf' => $pdfPath,
        ]);

        return redirect()
            ->route('admin.unduhan')
            ->with('success', 'Dokumen unduhan berhasil ditambahkan.');
    }

    /**
     * Perbarui nama atau file PDF dokumen unduhan.
     */
    public function update(Request $request, UnduhanPublik $unduhan)
    {
        $validated = $this->validateDokumen($request, false);
        $pdfPath = $this->replacePublicPhoto(
            $request->file('file_dokumen_pdf'),
            'akademik/unduhan',
            $unduhan->file_dokumen_pdf
        );

        $unduhan->update([
            'nama_dokumen'     => trim($validated['nama_dokumen']),
            'file_dokumen_pdf' => $pdfPath,
        ]);

        return redirect()
            ->route('admin.unduhan')
            ->with('success', 'Dokumen unduhan berhasil diperbarui.');
    }

    /**
     * Hapus dokumen beserta file PDF-nya.
     */
    public function destroy(UnduhanPublik $unduhan)
    {
        $this->deletePublicPhoto($unduhan->file_dokumen_pdf);
        $unduhan->delete();

        return redirect()
            ->route('admin.unduhan')
            ->with('success', 'Dokumen unduhan berhasil dihapus.');
    }

    private function validateDokumen(Request $request, bool $isCreating): array
    {
        $fileRules = $isCreating
            ? ['required', 'file', 'mimes:pdf', 'max:10240']
            : ['nullable', 'file', 'mimes:pdf', 'max:10240'];

        return $request->validate([
            'nama_dokumen'     => ['required', 'string', 'max:200'],
            'file_dokumen_pdf' => $fileRules,
        ], [
            'nama_dokumen.required'     => 'Nama dokumen wajib diisi.',
            'nama_dokumen.max'          => 'Nama dokumen maksimal 200 karakter.',
            'file_dokumen_pdf.required' => 'File PDF dokumen wajib diunggah.',
            'file_dokumen_pdf.mimes'    => 'Format file harus PDF.',
            'file_dokumen_pdf.max'      => 'Ukuran file PDF maksimal 10 MB.',
        ]);
    }
}
