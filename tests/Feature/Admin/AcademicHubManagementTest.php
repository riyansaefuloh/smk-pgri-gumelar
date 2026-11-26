<?php

use App\Models\Berita;
use App\Models\HalamanHeader;
use App\Models\KalenderAkademik;
use App\Models\KategoriBerita;
use App\Models\KategoriKegiatan;
use App\Models\ProgramKeahlian;
use App\Models\UnduhanPublik;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('guest users are redirected to login when accessing group a academic hub routes', function () {
    $this->get('/admin/program-keahlian')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/berita')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/kalender-akademik')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/unduhan')->assertRedirect(route('login', absolute: false));
});

test('admin can manage program keahlian and its header', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get('/admin/program-keahlian')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/ProgramKeahlian/Index'));

    // Update header publik jurusan
    $this->actingAs($admin)
        ->put('/admin/program-keahlian/header', [
            'judul_header' => 'Kompetensi Keahlian Unggulan',
            'subjudul_header' => 'Membekali siswa siap kerja dan berwirausaha.',
        ])
        ->assertRedirect(route('admin.program-keahlian'));

    expect(HalamanHeader::where('kode_halaman', 'jurusan')->first())
        ->judul_header->toBe('Kompetensi Keahlian Unggulan');

    // Create program keahlian baru
    $fotoAwal = UploadedFile::fake()->image('tkr.jpg', 800, 600);
    $this->actingAs($admin)
        ->post('/admin/program-keahlian', [
            'nama_program_keahlian' => 'Teknik Kendaraan Ringan',
            'deskripsi_jurusan' => 'Kompetensi keahlian perawatan dan perbaikan kendaraan ringan.',
            'prospek_karier' => 'Mekanik otomotif, service advisor.',
            'urutan_tampil' => 1,
            'foto_jurusan' => $fotoAwal,
            'poin_kompetensi' => [
                [
                    'pilihan_icon' => 'settings',
                    'judul' => 'Perawatan Mesin',
                    'deskripsi' => 'Diagnosa sistem EFI dan kelistrikan bodi.',
                ],
            ],
        ])
        ->assertRedirect(route('admin.program-keahlian'));

    $program = ProgramKeahlian::where('nama_program_keahlian', 'Teknik Kendaraan Ringan')->first();
    expect($program)->not->toBeNull()
        ->poin_kompetensi->toHaveCount(1);

    $oldPhotoPath = str_replace('/storage/', '', $program->foto_jurusan);
    Storage::disk('public')->assertExists($oldPhotoPath);

    // Update & ganti foto lama
    $fotoBaru = UploadedFile::fake()->image('tkr-baru.png', 800, 600);
    $this->actingAs($admin)
        ->put("/admin/program-keahlian/{$program->id}", [
            'nama_program_keahlian' => 'Teknik Kendaraan Ringan Otomotif',
            'deskripsi_jurusan' => 'Deskripsi terbaru program keahlian.',
            'prospek_karier' => 'Teknisi dealer resmi.',
            'urutan_tampil' => 2,
            'foto_jurusan' => $fotoBaru,
            'poin_kompetensi' => [
                [
                    'pilihan_icon' => 'bolt',
                    'judul' => 'Kelistrikan Otomotif',
                    'deskripsi' => 'Pemeliharaan sistem pengisian dan starter.',
                ],
                [
                    'pilihan_icon' => 'tool',
                    'judul' => 'Sasis & Pemindah Tenaga',
                    'deskripsi' => 'Servis rem, kopling, dan suspensi.',
                ],
            ],
        ])
        ->assertRedirect(route('admin.program-keahlian'));

    $program->refresh();
    $newPhotoPath = str_replace('/storage/', '', $program->foto_jurusan);

    expect($program)
        ->nama_program_keahlian->toBe('Teknik Kendaraan Ringan Otomotif')
        ->urutan_tampil->toBe(2)
        ->poin_kompetensi->toHaveCount(2);

    Storage::disk('public')->assertMissing($oldPhotoPath);
    Storage::disk('public')->assertExists($newPhotoPath);

    // Delete & cleanup foto
    $this->actingAs($admin)
        ->delete("/admin/program-keahlian/{$program->id}")
        ->assertRedirect(route('admin.program-keahlian'));

    expect(ProgramKeahlian::find($program->id))->toBeNull();
    Storage::disk('public')->assertMissing($newPhotoPath);
});

test('admin can manage berita with xss sanitization, filters, and protected kategori', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    // Create & update kategori berita
    $this->actingAs($admin)
        ->post('/admin/berita/kategori', ['nama_kategori' => 'Prestasi Siswa'])
        ->assertRedirect();

    $kategori = KategoriBerita::where('nama_kategori', 'Prestasi Siswa')->first();
    expect($kategori)->not->toBeNull()
        ->slug_kategori->toBe('prestasi-siswa');

    $this->actingAs($admin)
        ->put("/admin/berita/kategori/{$kategori->id}", ['nama_kategori' => 'Prestasi Akademik'])
        ->assertRedirect();

    expect($kategori->fresh()->nama_kategori)->toBe('Prestasi Akademik');

    // Update header berita
    $this->actingAs($admin)
        ->put('/admin/berita/header', [
            'judul_header' => 'Warta Sekolah Terkini',
            'subjudul_header' => 'Informasi resmi kegiatan dan pengumuman.',
        ])
        ->assertRedirect(route('admin.berita'));

    // Create & Edit page views
    $this->actingAs($admin)
        ->get('/admin/berita/create')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Berita/Form'));

    // Create berita dengan tag XSS & URL berbahaya
    $cover = UploadedFile::fake()->image('sampul.jpg', 900, 500);
    $this->actingAs($admin)
        ->post('/admin/berita', [
            'kategori_berita_id' => $kategori->id,
            'judul_berita' => 'Juara LKS Tingkat Kabupaten',
            'tanggal_publikasi' => '2026-11-20',
            'status_publikasi' => true,
            'gambar_sampul_berita' => $cover,
            'isi_konten_berita' => '<p onclick="alert(1)">Selamat kepada tim lomba. <a href="javascript:alert(1)">klik</a> <a href="//evil.com">phish</a> <a href="https://smk.sch.id">portal</a></p><script>alert("xss")</script>',
        ])
        ->assertRedirect(route('admin.berita'));

    $berita = Berita::where('judul_berita', 'Juara LKS Tingkat Kabupaten')->first();
    expect($berita)->not->toBeNull()
        ->slug_berita->toBe('juara-lks-tingkat-kabupaten')
        ->status_publikasi->toBeTrue();
    expect($berita->isi_konten_berita)
        ->toContain('Selamat kepada tim lomba.')
        ->toContain('href="https://smk.sch.id"')
        ->toContain('rel="noopener noreferrer"')
        ->not->toContain('<script>')
        ->not->toContain('alert("xss")')
        ->not->toContain('onclick')
        ->not->toContain('javascript:')
        ->not->toContain('//evil.com');

    // Kategori masih dipakai harus ditolak 422
    $this->actingAs($admin)
        ->deleteJson("/admin/berita/kategori/{$kategori->id}")
        ->assertStatus(422);

    // Toggle status ke draft
    $this->actingAs($admin)
        ->patch("/admin/berita/{$berita->id}/toggle")
        ->assertRedirect();

    expect($berita->fresh()->status_publikasi)->toBeFalse();

    // Filter index by status=0 & per_page=20
    $this->actingAs($admin)
        ->get('/admin/berita?status=0&per_page=20')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Berita/Index')
            ->where('filters.per_page', 20)
            ->has('beritas.data', 1)
        );

    $this->actingAs($admin)
        ->get("/admin/berita/{$berita->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Berita/Form'));

    // Delete berita lalu kategori boleh dihapus
    $coverPath = str_replace('/storage/', '', $berita->gambar_sampul_berita);
    $this->actingAs($admin)
        ->delete("/admin/berita/{$berita->id}")
        ->assertRedirect(route('admin.berita'));

    Storage::disk('public')->assertMissing($coverPath);

    $this->actingAs($admin)
        ->delete("/admin/berita/kategori/{$kategori->id}")
        ->assertRedirect();

    expect(KategoriBerita::find($kategori->id))->toBeNull();
});

test('admin can manage kalender akademik, time validation, waktu filters, and kategori protection', function () {
    $admin = User::factory()->create();

    // Kategori kegiatan
    $this->actingAs($admin)
        ->post('/admin/kalender-akademik/kategori', ['nama_kategori' => 'Ujian Sekolah'])
        ->assertRedirect();

    $kategori = KategoriKegiatan::where('nama_kategori', 'Ujian Sekolah')->first();
    expect($kategori)->not->toBeNull();

    $this->actingAs($admin)
        ->put('/admin/kalender-akademik/header', [
            'judul_header' => 'Agenda Akademik Sekolah',
            'subjudul_header' => 'Jadwal kegiatan resmi tahun ajaran berjalan.',
        ])
        ->assertRedirect(route('admin.kalender-akademik'));

    // Validasi jam_selesai < jam_mulai ditolak
    $this->actingAs($admin)
        ->post('/admin/kalender-akademik', [
            'kategori_kegiatan_id' => $kategori->id,
            'nama_kegiatan' => 'Ujian Praktik Kompetensi',
            'tanggal_kegiatan' => Carbon::today()->addDays(5)->toDateString(),
            'jam_mulai' => '13:00',
            'jam_selesai' => '09:00',
            'lokasi_kegiatan' => 'Bengkel Utama',
            'deskripsi_kegiatan' => 'Uji kompetensi praktik kejuruan.',
        ])
        ->assertSessionHasErrors('jam_selesai');

    // Create agenda valid (mendatang & lampau)
    $upcomingDate = Carbon::today()->addDays(7)->toDateString();
    $pastDate = Carbon::today()->subDays(7)->toDateString();

    $this->actingAs($admin)
        ->post('/admin/kalender-akademik', [
            'kategori_kegiatan_id' => $kategori->id,
            'nama_kegiatan' => 'Penilaian Sumatif Akhir',
            'tanggal_kegiatan' => $upcomingDate,
            'jam_mulai' => '07:30',
            'jam_selesai' => '11:30',
            'lokasi_kegiatan' => 'Ruang Teori 1-10',
            'deskripsi_kegiatan' => 'Pelaksanaan ujian tulis semester.',
        ])
        ->assertRedirect(route('admin.kalender-akademik'));

    KalenderAkademik::create([
        'kategori_kegiatan_id' => $kategori->id,
        'nama_kegiatan' => 'Rapat Awal Tahun',
        'tanggal_kegiatan' => $pastDate,
        'jam_mulai' => '08:00',
        'jam_selesai' => '10:00',
        'lokasi_kegiatan' => 'Aula Sekolah',
        'deskripsi_kegiatan' => 'Koordinasi pembagian tugas mengajar.',
    ]);

    $agenda = KalenderAkademik::where('nama_kegiatan', 'Penilaian Sumatif Akhir')->first();
    expect($agenda)->not->toBeNull();

    // Kategori masih dipakai harus return 422
    $this->actingAs($admin)
        ->deleteJson("/admin/kalender-akademik/kategori/{$kategori->id}")
        ->assertStatus(422);

    // Filter waktu=upcoming
    $this->actingAs($admin)
        ->get('/admin/kalender-akademik?waktu=upcoming')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Admin/KalenderAkademik/Index')
            ->has('kegiatans.data', 1)
            ->where('kegiatans.data.0.nama_kegiatan', 'Penilaian Sumatif Akhir')
        );

    // Update agenda
    $this->actingAs($admin)
        ->put("/admin/kalender-akademik/{$agenda->id}", [
            'kategori_kegiatan_id' => $kategori->id,
            'nama_kegiatan' => 'Penilaian Sumatif Akhir (Revisi)',
            'tanggal_kegiatan' => $upcomingDate,
            'jam_mulai' => '08:00',
            'jam_selesai' => '12:00',
            'lokasi_kegiatan' => 'Gedung B',
            'deskripsi_kegiatan' => 'Jadwal terbaru pelaksanaan sumatif.',
        ])
        ->assertRedirect(route('admin.kalender-akademik'));

    expect($agenda->fresh()->nama_kegiatan)->toBe('Penilaian Sumatif Akhir (Revisi)');

    // Destroy agenda
    $this->actingAs($admin)
        ->delete("/admin/kalender-akademik/{$agenda->id}")
        ->assertRedirect(route('admin.kalender-akademik'));

    expect(KalenderAkademik::find($agenda->id))->toBeNull();
});

test('admin can upload, update, search, and delete unduhan pdf documents', function () {
    Storage::fake('public');
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->get('/admin/unduhan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Unduhan/Index'));

    $this->actingAs($admin)
        ->put('/admin/unduhan/header', [
            'judul_header' => 'Pusat Dokumen Publik',
            'subjudul_header' => 'Unduh formulir dan panduan resmi sekolah.',
        ])
        ->assertRedirect(route('admin.unduhan'));

    $pdfAwal = UploadedFile::fake()->create('brosur-ppdb.pdf', 250, 'application/pdf');
    $this->actingAs($admin)
        ->post('/admin/unduhan', [
            'nama_dokumen' => 'Brosur SPMB 2026',
            'file_dokumen_pdf' => $pdfAwal,
        ])
        ->assertRedirect(route('admin.unduhan'));

    $dokumen = UnduhanPublik::where('nama_dokumen', 'Brosur SPMB 2026')->first();
    expect($dokumen)->not->toBeNull();

    $oldPdfPath = str_replace('/storage/', '', $dokumen->file_dokumen_pdf);
    Storage::disk('public')->assertExists($oldPdfPath);

    // Search query
    $this->actingAs($admin)
        ->get('/admin/unduhan?search=SPMB')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('unduhans.data', 1));

    // Replace PDF
    $pdfBaru = UploadedFile::fake()->create('brosur-spmb-revisi.pdf', 300, 'application/pdf');
    $this->actingAs($admin)
        ->put("/admin/unduhan/{$dokumen->id}", [
            'nama_dokumen' => 'Brosur SPMB 2026 Edisi Kedua',
            'file_dokumen_pdf' => $pdfBaru,
        ])
        ->assertRedirect(route('admin.unduhan'));

    $dokumen->refresh();
    $newPdfPath = str_replace('/storage/', '', $dokumen->file_dokumen_pdf);

    expect($dokumen->nama_dokumen)->toBe('Brosur SPMB 2026 Edisi Kedua');
    Storage::disk('public')->assertMissing($oldPdfPath);
    Storage::disk('public')->assertExists($newPdfPath);

    // Delete & cleanup PDF
    $this->actingAs($admin)
        ->delete("/admin/unduhan/{$dokumen->id}")
        ->assertRedirect(route('admin.unduhan'));

    expect(UnduhanPublik::find($dokumen->id))->toBeNull();
    Storage::disk('public')->assertMissing($newPdfPath);
});

test('public home page loads kategori relations and excludes draft berita', function () {
    $katBerita = KategoriBerita::create([
        'nama_kategori' => 'Pengumuman Resmi',
        'slug_kategori' => 'pengumuman-resmi',
    ]);

    Berita::create([
        'kategori_berita_id' => $katBerita->id,
        'judul_berita' => 'Berita Tayang Publik',
        'slug_berita' => 'berita-tayang-publik',
        'gambar_sampul_berita' => '/storage/akademik/berita/pub.jpg',
        'isi_konten_berita' => '<p>Konten publik.</p>',
        'tanggal_publikasi' => '2026-11-21',
        'status_publikasi' => true,
    ]);

    Berita::create([
        'kategori_berita_id' => $katBerita->id,
        'judul_berita' => 'Berita Draft Rahasia',
        'slug_berita' => 'berita-draft-rahasia',
        'gambar_sampul_berita' => '/storage/akademik/berita/draft.jpg',
        'isi_konten_berita' => '<p>Konten draft.</p>',
        'tanggal_publikasi' => '2026-11-22',
        'status_publikasi' => false,
    ]);

    $katKegiatan = KategoriKegiatan::create([
        'nama_kategori' => 'Agenda Sekolah',
    ]);

    KalenderAkademik::create([
        'kategori_kegiatan_id' => $katKegiatan->id,
        'nama_kegiatan' => 'Upacara Hari Guru',
        'tanggal_kegiatan' => Carbon::today()->addDays(2)->toDateString(),
        'jam_mulai' => '07:00',
        'jam_selesai' => '08:30',
        'lokasi_kegiatan' => 'Lapangan Utama',
        'deskripsi_kegiatan' => 'Upacara bendera peringatan hari guru.',
    ]);

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Public/Beranda')
            ->has('berita_terbaru', 1)
            ->where('berita_terbaru.0.judul_berita', 'Berita Tayang Publik')
            ->has('kalender_kegiatan', 1)
        );
});
