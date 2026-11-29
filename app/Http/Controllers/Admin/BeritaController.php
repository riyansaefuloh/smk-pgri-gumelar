<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\ManagesPageHeader;
use App\Http\Controllers\Admin\Concerns\ManagesPublicMedia;
use App\Http\Controllers\Controller;
use App\Models\Berita;
use App\Models\HalamanHeader;
use App\Models\KategoriBerita;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class BeritaController extends Controller
{
    use ManagesPageHeader;
    use ManagesPublicMedia;

    /**
     * Tampilkan daftar berita & pengumuman beserta filter dan kategori.
     */
    public function index(Request $request)
    {
        $rawSearch = $request->query('search');
        $search = is_string($rawSearch) ? mb_substr(trim($rawSearch), 0, 100) : '';

        $rawKategori = $request->query('kategori');
        $kategori = is_scalar($rawKategori) && ctype_digit((string) $rawKategori)
            ? (int) $rawKategori
            : null;

        $rawStatus = $request->query('status');
        $status = is_scalar($rawStatus) ? (string) $rawStatus : '';

        $perPage = $this->resolvePerPage($request);

        $beritas = Berita::query()
            ->with('kategoriBerita')
            ->when($search !== '', function ($query) use ($search) {
                $escaped = addcslashes($search, '%_\\');
                $query->where(function ($sub) use ($escaped) {
                    $sub->where('judul_berita', 'like', "%{$escaped}%")
                        ->orWhere('isi_konten_berita', 'like', "%{$escaped}%");
                });
            })
            ->when($kategori !== null, fn ($query) => $query->where('kategori_berita_id', $kategori))
            ->when($status !== '', function ($query) use ($status) {
                $isPublished = filter_var($status, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
                if ($isPublished !== null) {
                    $query->where('status_publikasi', $isPublished);
                }
            })
            ->orderByDesc('tanggal_publikasi')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        $kategoris = KategoriBerita::withCount('beritas')
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('Admin/Berita/Index', [
            'title'     => 'Berita & Pengumuman',
            'beritas'   => $beritas,
            'kategoris' => $kategoris,
            'header'    => HalamanHeader::where('kode_halaman', 'berita')->first(),
            'filters'   => [
                'search'   => $search,
                'kategori' => $kategori,
                'status'   => $status,
                'per_page' => $perPage,
            ],
            'stats' => [
                'total'     => Berita::count(),
                'published' => Berita::where('status_publikasi', true)->count(),
                'draft'     => Berita::where('status_publikasi', false)->count(),
            ],
        ]);
    }

    /**
     * Perbarui header halaman publik Berita & Pengumuman.
     */
    public function updateHeader(Request $request)
    {
        return $this->savePageHeader($request, 'berita', 'admin.berita', 'Berita & Pengumuman');
    }

    /**
     * Tampilkan halaman tulis berita baru.
     */
    public function create()
    {
        return Inertia::render('Admin/Berita/Form', [
            'title'     => 'Tulis Berita Baru',
            'berita'    => null,
            'kategoris' => KategoriBerita::orderBy('nama_kategori')->get(),
        ]);
    }

    /**
     * Simpan artikel berita baru.
     */
    public function store(Request $request)
    {
        $validated = $this->validateBerita($request, true);
        $cleanHtml = $this->sanitizeArticleHtml($validated['isi_konten_berita']);

        if (trim(strip_tags($cleanHtml)) === '') {
            return back()
                ->withErrors(['isi_konten_berita' => 'Isi konten berita tidak boleh kosong.'])
                ->withInput();
        }

        $fotoPath = $this->storePublicPhoto($request->file('gambar_sampul_berita'), 'akademik/berita');

        Berita::create([
            'kategori_berita_id'   => $validated['kategori_berita_id'],
            'judul_berita'         => trim($validated['judul_berita']),
            'slug_berita'          => $this->makeUniqueSlug(Berita::class, 'slug_berita', $validated['judul_berita'], 'berita'),
            'gambar_sampul_berita' => $fotoPath,
            'isi_konten_berita'    => $cleanHtml,
            'tanggal_publikasi'    => $validated['tanggal_publikasi'],
            'status_publikasi'     => $request->has('status_publikasi')
                ? $request->boolean('status_publikasi')
                : true,
        ]);

        return redirect()
            ->route('admin.berita')
            ->with('success', 'Berita baru berhasil disimpan.');
    }

    /**
     * Tampilkan halaman edit berita.
     */
    public function edit(Berita $berita)
    {
        return Inertia::render('Admin/Berita/Form', [
            'title'     => 'Edit Berita',
            'berita'    => $berita->load('kategoriBerita'),
            'kategoris' => KategoriBerita::orderBy('nama_kategori')->get(),
        ]);
    }

    /**
     * Perbarui berita yang sudah ada.
     */
    public function update(Request $request, Berita $berita)
    {
        $validated = $this->validateBerita($request, false);
        $cleanHtml = $this->sanitizeArticleHtml($validated['isi_konten_berita']);

        if (trim(strip_tags($cleanHtml)) === '') {
            return back()
                ->withErrors(['isi_konten_berita' => 'Isi konten berita tidak boleh kosong.'])
                ->withInput();
        }

        $fotoPath = $this->replacePublicPhoto(
            $request->file('gambar_sampul_berita'),
            'akademik/berita',
            $berita->gambar_sampul_berita
        );

        $judul = trim($validated['judul_berita']);
        $slug = $berita->judul_berita !== $judul
            ? $this->makeUniqueSlug(Berita::class, 'slug_berita', $judul, 'berita', $berita->id)
            : $berita->slug_berita;

        $berita->update([
            'kategori_berita_id'   => $validated['kategori_berita_id'],
            'judul_berita'         => $judul,
            'slug_berita'          => $slug,
            'gambar_sampul_berita' => $fotoPath,
            'isi_konten_berita'    => $cleanHtml,
            'tanggal_publikasi'    => $validated['tanggal_publikasi'],
            'status_publikasi'     => $request->has('status_publikasi')
                ? $request->boolean('status_publikasi')
                : $berita->status_publikasi,
        ]);

        return redirect()
            ->route('admin.berita')
            ->with('success', 'Data berita berhasil diperbarui.');
    }

    /**
     * Hapus berita beserta gambar sampulnya.
     */
    public function destroy(Berita $berita)
    {
        $this->deletePublicPhoto($berita->gambar_sampul_berita);
        $berita->delete();

        return redirect()
            ->route('admin.berita')
            ->with('success', 'Berita berhasil dihapus.');
    }

    /**
     * Ubah status publikasi berita secara cepat.
     */
    public function toggleStatus(Berita $berita)
    {
        $berita->update([
            'status_publikasi' => ! $berita->status_publikasi,
        ]);

        return back()->with(
            'success',
            $berita->status_publikasi ? 'Berita berhasil ditayangkan.' : 'Berita dipindahkan ke draft.'
        );
    }

    /**
     * Tambahkan kategori berita baru.
     */
    public function storeKategori(Request $request)
    {
        $request->merge([
            'nama_kategori' => trim((string) $request->input('nama_kategori', '')),
        ]);

        $validated = $request->validate([
            'nama_kategori' => ['required', 'string', 'max:100', 'unique:kategori_beritas,nama_kategori'],
        ], [
            'nama_kategori.required' => 'Nama kategori berita wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Kategori berita tersebut sudah ada.',
        ]);

        $nama = $validated['nama_kategori'];
        KategoriBerita::create([
            'nama_kategori' => $nama,
            'slug_kategori' => $this->makeUniqueSlug(KategoriBerita::class, 'slug_kategori', $nama, 'kategori'),
        ]);

        return back()->with('success', 'Kategori berita berhasil ditambahkan.');
    }

    /**
     * Perbarui nama kategori berita.
     */
    public function updateKategori(Request $request, KategoriBerita $kategori)
    {
        $request->merge([
            'nama_kategori' => trim((string) $request->input('nama_kategori', '')),
        ]);

        $validated = $request->validate([
            'nama_kategori' => [
                'required',
                'string',
                'max:100',
                Rule::unique('kategori_beritas', 'nama_kategori')->ignore($kategori->id),
            ],
        ], [
            'nama_kategori.required' => 'Nama kategori wajib diisi.',
            'nama_kategori.max'      => 'Nama kategori maksimal 100 karakter.',
            'nama_kategori.unique'   => 'Kategori berita tersebut sudah ada.',
        ]);

        $nama = $validated['nama_kategori'];
        $slug = $kategori->nama_kategori !== $nama
            ? $this->makeUniqueSlug(KategoriBerita::class, 'slug_kategori', $nama, 'kategori', $kategori->id)
            : $kategori->slug_kategori;

        $kategori->update([
            'nama_kategori' => $nama,
            'slug_kategori' => $slug,
        ]);

        return back()->with('success', 'Kategori berita berhasil diperbarui.');
    }

    /**
     * Hapus kategori berita bila tidak dipakai.
     */
    public function destroyKategori(Request $request, KategoriBerita $kategori)
    {
        if ($kategori->beritas()->exists()) {
            $errorMessage = 'Kategori tidak dapat dihapus karena masih digunakan oleh berita.';

            if ($request->expectsJson()) {
                return response()->json(['message' => $errorMessage], 422);
            }

            return back()->with('error', $errorMessage);
        }

        $kategori->delete();

        return back()->with('success', 'Kategori berita berhasil dihapus.');
    }

    private function validateBerita(Request $request, bool $isCreating): array
    {
        $sampulRules = $isCreating
            ? ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072']
            : ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'];

        return $request->validate([
            'kategori_berita_id'   => ['required', 'integer', 'exists:kategori_beritas,id'],
            'judul_berita'         => ['required', 'string', 'max:200'],
            'isi_konten_berita'    => ['required', 'string', 'max:100000'],
            'tanggal_publikasi'    => ['required', 'date'],
            'status_publikasi'     => ['nullable', 'boolean'],
            'gambar_sampul_berita' => $sampulRules,
        ], [
            'kategori_berita_id.required'   => 'Kategori berita wajib dipilih.',
            'kategori_berita_id.exists'     => 'Kategori berita tidak valid.',
            'judul_berita.required'         => 'Judul berita wajib diisi.',
            'judul_berita.max'              => 'Judul berita maksimal 200 karakter.',
            'isi_konten_berita.required'    => 'Isi konten berita wajib diisi.',
            'tanggal_publikasi.required'    => 'Tanggal publikasi wajib diisi.',
            'tanggal_publikasi.date'        => 'Format tanggal publikasi tidak valid.',
            'gambar_sampul_berita.required' => 'Gambar sampul berita wajib diunggah.',
            'gambar_sampul_berita.image'    => 'File sampul harus berupa gambar.',
            'gambar_sampul_berita.mimes'    => 'Format sampul harus JPG, PNG, atau WebP.',
            'gambar_sampul_berita.max'      => 'Ukuran sampul maksimal 3 MB.',
        ]);
    }

    /**
     * Sanitasi HTML artikel dari TipTap dengan whitelist tag & atribut aman.
     */
    private function sanitizeArticleHtml(string $html): string
    {
        if (trim($html) === '') {
            return '';
        }

        $dom = new \DOMDocument('1.0', 'UTF-8');
        $prevUseErrors = libxml_use_internal_errors(true);
        $dom->loadHTML(
            '<?xml encoding="utf-8" ?><div id="__root">' . $html . '</div>',
            LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET | LIBXML_NOERROR
        );
        libxml_clear_errors();
        libxml_use_internal_errors($prevUseErrors);

        $root = $dom->getElementById('__root');
        if (! $root) {
            return '';
        }

        $xpath = new \DOMXPath($dom);

        // Hapus elemen berbahaya beserta seluruh isinya sebelum pembersihan tag
        $blockedNodes = $xpath->query('//script | //style | //iframe | //object | //embed | //svg | //math | //template | //form | //input | //button | //textarea | //select | //noscript');
        if ($blockedNodes) {
            foreach (iterator_to_array($blockedNodes) as $blocked) {
                $blocked->parentNode?->removeChild($blocked);
            }
        }

        $allNodes = $xpath->query('//*');
        if ($allNodes) {
            foreach ($allNodes as $node) {
                if (! $node instanceof \DOMElement || $node->getAttribute('id') === '__root') {
                    continue;
                }

                $tag = strtolower($node->tagName);
                $attrNames = [];
                foreach ($node->attributes as $attr) {
                    $attrNames[] = $attr->nodeName;
                }

                foreach ($attrNames as $attrName) {
                    if ($tag === 'a' && strtolower($attrName) === 'href') {
                        $href = preg_replace('/[\x00-\x20\x7F]+/u', '', trim($node->getAttribute('href')));
                        if (! preg_match('#^(https?://|mailto:|/(?!/))#i', (string) $href)) {
                            $node->removeAttribute('href');
                        } else {
                            $node->setAttribute('href', (string) $href);
                        }
                        continue;
                    }

                    $node->removeAttribute($attrName);
                }

                if ($tag === 'a' && $node->hasAttribute('href')) {
                    $node->setAttribute('rel', 'noopener noreferrer');
                    $node->setAttribute('target', '_blank');
                }
            }
        }

        $clean = '';
        foreach ($root->childNodes as $child) {
            $clean .= $dom->saveHTML($child);
        }

        $allowedTags = '<p><br><strong><b><em><i><u><s><h2><h3><h4><ul><ol><li><blockquote><a>';

        return trim(strip_tags($clean, $allowedTags));
    }
}
