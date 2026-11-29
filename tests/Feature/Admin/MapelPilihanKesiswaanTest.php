<?php

use App\Models\HalamanHeader;
use App\Models\KategoriKesiswaan;
use App\Models\KegiatanKesiswaan;
use App\Models\MapelPilihan;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guest users are redirected to login when accessing mapel pilihan and kesiswaan routes', function () {
    $this->get('/admin/mapel-pilihan')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/kesiswaan')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/ekstrakurikuler')->assertRedirect(route('login', absolute: false));
    $this->get('/admin/osis-kesiswaan')->assertRedirect(route('login', absolute: false));
});

test('admin can access and manage mapel pilihan and its header', function () {
    $admin = User::factory()->create();

    // 1. Visit Index Page
    $this->actingAs($admin)
        ->get('/admin/mapel-pilihan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/MapelPilihan/Index'));

    // 2. Update Header
    $this->actingAs($admin)
        ->put('/admin/mapel-pilihan/header', [
            'judul_header'    => 'Mata Pelajaran Pilihan TSM',
            'subjudul_header' => 'Membekali skill terapan akuntansi bengkel & digital.',
        ])
        ->assertRedirect(route('admin.mapel-pilihan'));

    expect(HalamanHeader::where('kode_halaman', 'mapel_pilihan')->first())
        ->judul_header->toBe('Mata Pelajaran Pilihan TSM');

    // 3. Create Mapel Pilihan
    $this->actingAs($admin)
        ->post('/admin/mapel-pilihan', [
            'nama_mapel'    => 'Akuntansi & Keuangan Lembaga (AKL)',
            'deskripsi'     => 'Fokus pada pembukuan kas harian dan invoice bengkel.',
            'materi'        => "Jurnal Kas Harian\nStok Suku Cadang\nPajak Sederhana",
            'prospek_karir' => 'Staff Keuangan Bengkel, Kasir Bengkel, Wirausaha Mandiri',
            'is_aktif'      => true,
            'urutan'        => 1,
        ])
        ->assertRedirect(route('admin.mapel-pilihan'));

    $mapel = MapelPilihan::where('nama_mapel', 'Akuntansi & Keuangan Lembaga (AKL)')->first();
    expect($mapel)->not->toBeNull()
        ->and($mapel->slug)->toBe('akuntansi-keuangan-lembaga-akl')
        ->and($mapel->is_aktif)->toBeTrue();

    // 4. Update Mapel Pilihan
    $this->actingAs($admin)
        ->put("/admin/mapel-pilihan/{$mapel->id}", [
            'nama_mapel'    => 'Akuntansi & Pembukuan Bengkel (AKL)',
            'deskripsi'     => 'Fokus revisi pada pembukuan kas modern.',
            'materi'        => "Jurnal Kas Modern\nStok Digital",
            'prospek_karir' => 'Supervisor Administrasi Bengkel',
            'is_aktif'      => true,
            'urutan'        => 1,
        ])
        ->assertRedirect(route('admin.mapel-pilihan'));

    $mapel->refresh();
    expect($mapel->nama_mapel)->toBe('Akuntansi & Pembukuan Bengkel (AKL)');

    // 5. Toggle Status
    $this->actingAs($admin)
        ->patch("/admin/mapel-pilihan/{$mapel->id}/toggle")
        ->assertRedirect(route('admin.mapel-pilihan'));

    $mapel->refresh();
    expect($mapel->is_aktif)->toBeFalse();

    // 6. Delete
    $this->actingAs($admin)
        ->delete("/admin/mapel-pilihan/{$mapel->id}")
        ->assertRedirect(route('admin.mapel-pilihan'));

    expect(MapelPilihan::find($mapel->id))->toBeNull();
});

test('admin can manage dynamic categories for kesiswaan', function () {
    $admin = User::factory()->create();

    // Create kategori baru
    $this->actingAs($admin)
        ->from('/admin/kesiswaan')
        ->post('/admin/kesiswaan/kategori', [
            'nama_kategori' => 'Klub Bahasa & Komputer',
        ])
        ->assertRedirect('/admin/kesiswaan');

    $kat = KategoriKesiswaan::where('nama_kategori', 'Klub Bahasa & Komputer')->first();
    expect($kat)->not->toBeNull()
        ->and($kat->slug_kategori)->toBe('klub-bahasa-komputer');

    // Update kategori
    $this->actingAs($admin)
        ->from('/admin/kesiswaan')
        ->put("/admin/kesiswaan/kategori/{$kat->id}", [
            'nama_kategori' => 'Klub Digital & Multimedia',
        ])
        ->assertRedirect('/admin/kesiswaan');

    $kat->refresh();
    expect($kat->nama_kategori)->toBe('Klub Digital & Multimedia');

    // Create kegiatan using this category
    $kegiatan = KegiatanKesiswaan::create([
        'kategori_kesiswaan_id' => $kat->id,
        'nama_kegiatan'         => 'Desain Grafis Canva',
        'deskripsi'             => 'Pelatihan desain konten media promosi.',
        'jadwal_lokasi'         => 'Sabtu 10:00 - 12:00 | Lab Komputer',
        'is_aktif'              => true,
        'urutan'                => 1,
    ]);

    // Try delete when in use -> should be prevented with error
    $this->actingAs($admin)
        ->delete("/admin/kesiswaan/kategori/{$kat->id}")
        ->assertSessionHas('error');

    expect(KategoriKesiswaan::find($kat->id))->not->toBeNull();

    // Delete kegiatan, then delete category -> should succeed
    $kegiatan->delete();
    $this->actingAs($admin)
        ->delete("/admin/kesiswaan/kategori/{$kat->id}")
        ->assertSessionHas('success');

    expect(KategoriKesiswaan::find($kat->id))->toBeNull();
});

test('admin can access and manage kegiatan kesiswaan across dynamic categories', function () {
    $admin = User::factory()->create();

    // 1. Visit Index Page & aliases
    $this->actingAs($admin)
        ->get('/admin/kesiswaan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Admin/Kesiswaan/Index'));

    $this->actingAs($admin)
        ->get('/admin/ekstrakurikuler')
        ->assertRedirect(route('admin.kesiswaan'));

    $this->actingAs($admin)
        ->get('/admin/osis-kesiswaan')
        ->assertRedirect(route('admin.kesiswaan'));

    // 2. Update Header
    $this->actingAs($admin)
        ->put('/admin/kesiswaan/header', [
            'judul_header'    => 'Aktivitas Kesiswaan & Karakter',
            'subjudul_header' => 'Wadah pembentukan soft-skill dan kepemimpinan siswa.',
        ])
        ->assertRedirect(route('admin.kesiswaan'));

    expect(HalamanHeader::where('kode_halaman', 'kesiswaan')->first())
        ->judul_header->toBe('Aktivitas Kesiswaan & Karakter');

    $katEkskul = KategoriKesiswaan::firstOrCreate(['nama_kategori' => 'Ekstrakurikuler']);
    $katOsis = KategoriKesiswaan::firstOrCreate(['nama_kategori' => 'OSIS']);

    // 3. Create Kegiatan
    $this->actingAs($admin)
        ->post('/admin/kesiswaan', [
            'kategori_kesiswaan_id' => $katEkskul->id,
            'nama_kegiatan'         => 'Pramuka Gudep Gumelar',
            'deskripsi'             => 'Latihan kepramukaan mingguan dan survival.',
            'jadwal_lokasi'         => 'Jumat 14:00 - 16:30 | Lapangan Utama',
            'is_aktif'              => true,
            'urutan'                => 1,
        ])
        ->assertRedirect(route('admin.kesiswaan'));

    $ekskul = KegiatanKesiswaan::where('nama_kegiatan', 'Pramuka Gudep Gumelar')->first();
    expect($ekskul)->not->toBeNull()
        ->and($ekskul->kategori_kesiswaan_id)->toBe($katEkskul->id);

    $this->actingAs($admin)
        ->post('/admin/kesiswaan', [
            'kategori_kesiswaan_id' => $katOsis->id,
            'nama_kegiatan'         => 'Pengurus OSIS Periode 2026/2027',
            'deskripsi'             => 'Organisasi intra sekolah pembawa aspirasi siswa.',
            'jadwal_lokasi'         => 'Rapat Rutin Setiap Rabu | Ruang OSIS',
            'is_aktif'              => true,
            'urutan'                => 1,
        ])
        ->assertRedirect(route('admin.kesiswaan'));

    $osis = KegiatanKesiswaan::where('nama_kegiatan', 'Pengurus OSIS Periode 2026/2027')->first();
    expect($osis)->not->toBeNull()
        ->and($osis->kategori_kesiswaan_id)->toBe($katOsis->id);

    // 4. Update Kegiatan
    $this->actingAs($admin)
        ->put("/admin/kesiswaan/{$ekskul->id}", [
            'kategori_kesiswaan_id' => $katEkskul->id,
            'nama_kegiatan'         => 'Pramuka Penegak Bantara',
            'deskripsi'             => 'Latihan kepramukaan dan pelantikan bantara.',
            'jadwal_lokasi'         => 'Jumat 14:00 - 17:00 | Lapangan Utama',
            'is_aktif'              => true,
            'urutan'                => 1,
        ])
        ->assertRedirect(route('admin.kesiswaan'));

    $ekskul->refresh();
    expect($ekskul->nama_kegiatan)->toBe('Pramuka Penegak Bantara');

    // 5. Toggle Status
    $this->actingAs($admin)
        ->patch("/admin/kesiswaan/{$ekskul->id}/toggle")
        ->assertRedirect(route('admin.kesiswaan'));

    $ekskul->refresh();
    expect($ekskul->is_aktif)->toBeFalse();

    // 6. Delete
    $this->actingAs($admin)
        ->delete("/admin/kesiswaan/{$osis->id}")
        ->assertRedirect(route('admin.kesiswaan'));

    expect(KegiatanKesiswaan::find($osis->id))->toBeNull();
});
