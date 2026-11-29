<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\HalamanHeader;
use App\Models\ProgramKeahlian;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProgramKeahlianController extends Controller
{
    use ManagesPageHeader;
    use ManagesPublicMedia;

    /**
     * Tampilkan daftar program keahlian & pengaturan header halaman jurusan.
     */
    public function index()
    {
        return Inertia::render('Admin/ProgramKeahlian/Index', [
            'title'    => 'Program Keahlian',
            'programs' => ProgramKeahlian::orderBy('urutan_tampil')->orderBy('id')->get(),
            'header'   => HalamanHeader::where('kode_halaman', 'jurusan')->first(),
        ]);
    }

    /**
     * Perbarui judul & subjudul header halaman publik Program Keahlian.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'jurusan', 'admin.program-keahlian', 'Program Keahlian');
    }

    /**
     * Simpan program keahlian baru beserta poin kompetensinya.
     */
    public function store(Request $request)
    {
        $validated = $this->validateProgram($request, true);
        $fotoPath = $this->storePublicPhoto($request->file('foto_jurusan'), 'akademik/jurusan');

        ProgramKeahlian::create([
            'nama_program_keahlian' => trim($validated['nama_program_keahlian']),
            'deskripsi_jurusan'     => trim($validated['deskripsi_jurusan']),
            'prospek_karier'        => trim($validated['prospek_karier']),
            'foto_jurusan'          => $fotoPath,
            'poin_kompetensi'       => $this->normalizeKompetensi($validated['poin_kompetensi'] ?? []),
            'urutan_tampil'         => (int) ($validated['urutan_tampil'] ?? 1),
        ]);

        return redirect()
            ->route('admin.program-keahlian')
            ->with('success', 'Program keahlian berhasil ditambahkan.');
    }

    /**
     * Perbarui data program keahlian yang sudah ada.
     */
    public function update(Request $request, ProgramKeahlian $programKeahlian)
    {
        $validated = $this->validateProgram($request, false);
        $fotoPath = $this->replacePublicPhoto(
            $request->file('foto_jurusan'),
            'akademik/jurusan',
            $programKeahlian->foto_jurusan
        );

        $programKeahlian->update([
            'nama_program_keahlian' => trim($validated['nama_program_keahlian']),
            'deskripsi_jurusan'     => trim($validated['deskripsi_jurusan']),
            'prospek_karier'        => trim($validated['prospek_karier']),
            'foto_jurusan'          => $fotoPath,
            'poin_kompetensi'       => $this->normalizeKompetensi($validated['poin_kompetensi'] ?? []),
            'urutan_tampil'         => (int) ($validated['urutan_tampil'] ?? $programKeahlian->urutan_tampil),
        ]);

        return redirect()
            ->route('admin.program-keahlian')
            ->with('success', 'Data program keahlian berhasil diperbarui.');
    }

    /**
     * Hapus program keahlian beserta foto dokumentasinya.
     */
    public function destroy(ProgramKeahlian $programKeahlian)
    {
        $this->deletePublicPhoto($programKeahlian->foto_jurusan);
        $programKeahlian->delete();

        return redirect()
            ->route('admin.program-keahlian')
            ->with('success', 'Program keahlian berhasil dihapus.');
    }

    private function validateProgram(Request $request, bool $isCreating): array
    {
        $fotoRules = $isCreating
            ? ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072']
            : ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];

        return $request->validate([
            'nama_program_keahlian'            => ['required', 'string', 'max:200'],
            'deskripsi_jurusan'                => ['required', 'string', 'max:20000'],
            'prospek_karier'                   => ['required', 'string', 'max:20000'],
            'urutan_tampil'                    => ['nullable', 'integer', 'min:0', 'max:100000'],
            'foto_jurusan'                     => $fotoRules,
            'poin_kompetensi'                  => ['nullable', 'array', 'max:12'],
            'poin_kompetensi.*.pilihan_icon'   => ['required', 'string', 'in:build,settings,bolt,cpu,tool,award,book,briefcase'],
            'poin_kompetensi.*.judul'          => ['required', 'string', 'max:120'],
            'poin_kompetensi.*.deskripsi'      => ['nullable', 'string', 'max:500'],
        ], [
            'nama_program_keahlian.required'          => 'Nama program keahlian wajib diisi.',
            'deskripsi_jurusan.required'              => 'Deskripsi jurusan wajib diisi.',
            'prospek_karier.required'                 => 'Prospek karier wajib diisi.',
            'foto_jurusan.required'                   => 'Foto program keahlian wajib diunggah.',
            'foto_jurusan.image'                      => 'File foto harus berupa gambar.',
            'foto_jurusan.mimes'                      => 'Format foto harus JPG, PNG, atau WebP.',
            'foto_jurusan.max'                        => 'Ukuran foto maksimal 3 MB.',
            'poin_kompetensi.max'                     => 'Poin kompetensi maksimal 12 item.',
            'poin_kompetensi.*.pilihan_icon.required' => 'Ikon poin kompetensi wajib dipilih.',
            'poin_kompetensi.*.pilihan_icon.in'       => 'Pilihan ikon kompetensi tidak valid.',
            'poin_kompetensi.*.judul.required'        => 'Judul poin kompetensi wajib diisi.',
        ]);
    }

    private function normalizeKompetensi(array $items): array
    {
        return collect($items)
            ->map(fn (array $item) => [
                'pilihan_icon' => (string) ($item['pilihan_icon'] ?? 'build'),
                'judul'        => trim((string) ($item['judul'] ?? '')),
                'deskripsi'    => trim((string) ($item['deskripsi'] ?? '')),
            ])
            ->values()
            ->all();
    }
}
