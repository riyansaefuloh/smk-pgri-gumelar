<?php

use App\Http\Controllers\Admin\AlumniTracerController;
use App\Http\Controllers\Admin\BerandaController;
use App\Http\Controllers\Admin\BeritaController;
use App\Http\Controllers\Admin\GuruController;
use App\Http\Controllers\Admin\KalenderAkademikController;
use App\Http\Controllers\Admin\KesiswaanController;
use App\Http\Controllers\Admin\KodeAlumniController;
use App\Http\Controllers\Admin\LowonganKerjaController;
use App\Http\Controllers\Admin\MapelPilihanController;
use App\Http\Controllers\Admin\MitraDudiController;
use App\Http\Controllers\Admin\ProgramKeahlianController;
use App\Http\Controllers\Admin\SarprasController;
use App\Http\Controllers\Admin\SejarahSekolahController;
use App\Http\Controllers\Admin\SpmbGelombangController;
use App\Http\Controllers\Admin\SpmbHalamanController;
use App\Http\Controllers\Admin\SpmbPendaftarController;
use App\Http\Controllers\Admin\StrukturOrganisasiController;
use App\Http\Controllers\Admin\TefaBengkelController;
use App\Http\Controllers\Admin\TefaKaryaController;
use App\Http\Controllers\Admin\TentangSekolahController;
use App\Http\Controllers\Admin\UnduhanPublikController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
/*
|--------------------------------------------------------------------------
| Admin CMS Routes (Prefix: /admin, Middleware: auth, verified)
|--------------------------------------------------------------------------
*/

// 1. Profil Sekolah
Route::get('/beranda', [BerandaController::class, 'index'])->name('beranda');
Route::put('/beranda/hero', [BerandaController::class, 'updateHero'])->name('beranda.hero.update');
Route::put('/beranda/sambutan', [BerandaController::class, 'updateSambutan'])->name('beranda.sambutan.update');
Route::put('/beranda/banner-bawah', [BerandaController::class, 'updateBannerBawah'])->name('beranda.banner-bawah.update');

Route::get('/tentang-sekolah', [TentangSekolahController::class, 'index'])->name('tentang-sekolah');
Route::put('/tentang-sekolah/profil', [TentangSekolahController::class, 'updateProfil'])->name('tentang-sekolah.profil.update');
Route::put('/tentang-sekolah/statistik', [TentangSekolahController::class, 'updateStatistik'])->name('tentang-sekolah.statistik.update');
Route::put('/tentang-sekolah/visi', [TentangSekolahController::class, 'updateVisi'])->name('tentang-sekolah.visi.update');
Route::put('/tentang-sekolah/misi', [TentangSekolahController::class, 'updateMisi'])->name('tentang-sekolah.misi.update');
Route::put('/tentang-sekolah/legalitas', [TentangSekolahController::class, 'updateLegalitas'])->name('tentang-sekolah.legalitas.update');

Route::get('/sejarah-sekolah', [SejarahSekolahController::class, 'index'])->name('sejarah-sekolah');
Route::put('/sejarah-sekolah/narasi', [SejarahSekolahController::class, 'updateNarasi'])->name('sejarah-sekolah.narasi.update');
Route::put('/sejarah-sekolah/milestone', [SejarahSekolahController::class, 'updateMilestone'])->name('sejarah-sekolah.milestone.update');

Route::get('/struktur-organisasi', [StrukturOrganisasiController::class, 'index'])->name('struktur-organisasi');
Route::put('/struktur-organisasi', [StrukturOrganisasiController::class, 'update'])->name('struktur-organisasi.update');

Route::get('/guru', [GuruController::class, 'index'])->name('guru');
Route::put('/guru/header', [GuruController::class, 'updateHeader'])->name('guru.header.update');
Route::post('/guru', [GuruController::class, 'store'])->name('guru.store');
Route::put('/guru/{guru}', [GuruController::class, 'update'])->name('guru.update');
Route::delete('/guru/{guru}', [GuruController::class, 'destroy'])->name('guru.destroy');

Route::get('/sarpras', [SarprasController::class, 'index'])->name('sarpras');
Route::put('/sarpras/header', [SarprasController::class, 'updateHeader'])->name('sarpras.header.update');
Route::post('/sarpras', [SarprasController::class, 'store'])->name('sarpras.store');
Route::put('/sarpras/{sarpras}', [SarprasController::class, 'update'])->name('sarpras.update');
Route::delete('/sarpras/{sarpras}', [SarprasController::class, 'destroy'])->name('sarpras.destroy');
Route::patch('/sarpras/{sarpras}/toggle', [SarprasController::class, 'toggleStatus'])->name('sarpras.toggle');

Route::post('/sarpras/kategori', [SarprasController::class, 'storeKategori'])->name('sarpras.kategori.store');
Route::put('/sarpras/kategori/{kategori}', [SarprasController::class, 'updateKategori'])->name('sarpras.kategori.update');
Route::delete('/sarpras/kategori/{kategori}', [SarprasController::class, 'destroyKategori'])->name('sarpras.kategori.destroy');

// 2. SPMB (PPDB Online)
// 2.1 Pengaturan & Brosur SPMB (Controller Aktif)
Route::get('/spmb-halaman', [SpmbHalamanController::class, 'index'])->name('spmb-halaman.index');
Route::post('/spmb-halaman/hero', [SpmbHalamanController::class, 'updateHero'])->name('spmb-halaman.hero');
Route::put('/spmb-halaman/biaya', [SpmbHalamanController::class, 'updateBiaya'])->name('spmb-halaman.biaya');
Route::put('/spmb-halaman/alur', [SpmbHalamanController::class, 'updateAlur'])->name('spmb-halaman.alur');
Route::post('/spmb-halaman/banner', [SpmbHalamanController::class, 'updateBanner'])->name('spmb-halaman.banner');
Route::post('/spmb-halaman', [SpmbHalamanController::class, 'update'])->name('spmb-halaman.update');

// 2.2 Master Jadwal Gelombang (Controller Aktif)
Route::resource('/spmb-gelombang', SpmbGelombangController::class)->except(['create', 'show', 'edit']);
Route::patch('/spmb-gelombang/{spmbGelombang}/toggle', [SpmbGelombangController::class, 'toggleStatus'])->name('spmb-gelombang.toggle');

// 2.3 Data Pendaftar Siswa (Controller Aktif)
Route::get('/spmb-pendaftar', [SpmbPendaftarController::class, 'index'])->name('spmb-pendaftar');
Route::get('/spmb-pendaftar/export', [SpmbPendaftarController::class, 'exportExcel'])->name('spmb-pendaftar.export');
Route::patch('/spmb-pendaftar/{spmbPendaftar}/status', [SpmbPendaftarController::class, 'updateStatus'])->name('spmb-pendaftar.status');
Route::delete('/spmb-pendaftar/{spmbPendaftar}', [SpmbPendaftarController::class, 'destroy'])->name('spmb-pendaftar.destroy');
Route::get('/spmb-pendaftar/{spmbPendaftar}/pdf', [SpmbPendaftarController::class, 'downloadPdf'])->name('spmb-pendaftar.pdf');

// 3. Academic Hub (Program Keahlian, Berita, Kalender, Unduhan, Mapel Pilihan, Ekstrakurikuler, Kokurikuler & OSIS)
Route::get('/program-keahlian', [ProgramKeahlianController::class, 'index'])->name('program-keahlian');
Route::put('/program-keahlian/header', [ProgramKeahlianController::class, 'updateHeader'])->name('program-keahlian.header.update');
Route::post('/program-keahlian', [ProgramKeahlianController::class, 'store'])->name('program-keahlian.store');
Route::put('/program-keahlian/{programKeahlian}', [ProgramKeahlianController::class, 'update'])->name('program-keahlian.update');
Route::delete('/program-keahlian/{programKeahlian}', [ProgramKeahlianController::class, 'destroy'])->name('program-keahlian.destroy');

Route::get('/berita', [BeritaController::class, 'index'])->name('berita');
Route::put('/berita/header', [BeritaController::class, 'updateHeader'])->name('berita.header.update');
Route::get('/berita/create', [BeritaController::class, 'create'])->name('berita.create');
Route::post('/berita', [BeritaController::class, 'store'])->name('berita.store');
Route::post('/berita/kategori', [BeritaController::class, 'storeKategori'])->name('berita.kategori.store');
Route::put('/berita/kategori/{kategori}', [BeritaController::class, 'updateKategori'])->name('berita.kategori.update');
Route::delete('/berita/kategori/{kategori}', [BeritaController::class, 'destroyKategori'])->name('berita.kategori.destroy');
Route::get('/berita/{berita}/edit', [BeritaController::class, 'edit'])->name('berita.edit');
Route::put('/berita/{berita}', [BeritaController::class, 'update'])->name('berita.update');
Route::delete('/berita/{berita}', [BeritaController::class, 'destroy'])->name('berita.destroy');
Route::patch('/berita/{berita}/toggle', [BeritaController::class, 'toggleStatus'])->name('berita.toggle');

Route::get('/kalender-akademik', [KalenderAkademikController::class, 'index'])->name('kalender-akademik');
Route::put('/kalender-akademik/header', [KalenderAkademikController::class, 'updateHeader'])->name('kalender-akademik.header.update');
Route::post('/kalender-akademik', [KalenderAkademikController::class, 'store'])->name('kalender-akademik.store');
Route::post('/kalender-akademik/kategori', [KalenderAkademikController::class, 'storeKategori'])->name('kalender-akademik.kategori.store');
Route::put('/kalender-akademik/kategori/{kategori}', [KalenderAkademikController::class, 'updateKategori'])->name('kalender-akademik.kategori.update');
Route::delete('/kalender-akademik/kategori/{kategori}', [KalenderAkademikController::class, 'destroyKategori'])->name('kalender-akademik.kategori.destroy');
Route::put('/kalender-akademik/{kalender}', [KalenderAkademikController::class, 'update'])->name('kalender-akademik.update');
Route::delete('/kalender-akademik/{kalender}', [KalenderAkademikController::class, 'destroy'])->name('kalender-akademik.destroy');

Route::get('/unduhan', [UnduhanPublikController::class, 'index'])->name('unduhan');
Route::put('/unduhan/header', [UnduhanPublikController::class, 'updateHeader'])->name('unduhan.header.update');
Route::post('/unduhan', [UnduhanPublikController::class, 'store'])->name('unduhan.store');
Route::put('/unduhan/{unduhan}', [UnduhanPublikController::class, 'update'])->name('unduhan.update');
Route::delete('/unduhan/{unduhan}', [UnduhanPublikController::class, 'destroy'])->name('unduhan.destroy');

Route::get('/mapel-pilihan', [MapelPilihanController::class, 'index'])->name('mapel-pilihan');
Route::put('/mapel-pilihan/header', [MapelPilihanController::class, 'updateHeader'])->name('mapel-pilihan.header.update');
Route::post('/mapel-pilihan', [MapelPilihanController::class, 'store'])->name('mapel-pilihan.store');
Route::match(['put', 'post'], '/mapel-pilihan/{mapelPilihan}', [MapelPilihanController::class, 'update'])->name('mapel-pilihan.update');
Route::delete('/mapel-pilihan/{mapelPilihan}', [MapelPilihanController::class, 'destroy'])->name('mapel-pilihan.destroy');
Route::patch('/mapel-pilihan/{mapelPilihan}/toggle', [MapelPilihanController::class, 'toggleStatus'])->name('mapel-pilihan.toggle');

// Kategori Kesiswaan CRUD (harus sebelum rute wildcard /{kegiatanKesiswaan})
Route::post('/kesiswaan/kategori', [KesiswaanController::class, 'storeKategori'])->name('kesiswaan.kategori.store');
Route::put('/kesiswaan/kategori/{kategori}', [KesiswaanController::class, 'updateKategori'])->name('kesiswaan.kategori.update');
Route::delete('/kesiswaan/kategori/{kategori}', [KesiswaanController::class, 'destroyKategori'])->name('kesiswaan.kategori.destroy');

Route::get('/kesiswaan', [KesiswaanController::class, 'index'])->name('kesiswaan');
Route::put('/kesiswaan/header', [KesiswaanController::class, 'updateHeader'])->name('kesiswaan.header.update');
Route::post('/kesiswaan', [KesiswaanController::class, 'store'])->name('kesiswaan.store');
Route::match(['put', 'post'], '/kesiswaan/{kegiatanKesiswaan}', [KesiswaanController::class, 'update'])->whereNumber('kegiatanKesiswaan')->name('kesiswaan.update');
Route::delete('/kesiswaan/{kegiatanKesiswaan}', [KesiswaanController::class, 'destroy'])->whereNumber('kegiatanKesiswaan')->name('kesiswaan.destroy');
Route::patch('/kesiswaan/{kegiatanKesiswaan}/toggle', [KesiswaanController::class, 'toggleStatus'])->whereNumber('kegiatanKesiswaan')->name('kesiswaan.toggle');

// Alias kompatibilitas rute lama kesiswaan
Route::get('/ekstrakurikuler', fn() => redirect()->route('admin.kesiswaan'))->name('ekstrakurikuler');
Route::get('/osis-kesiswaan', fn() => redirect()->route('admin.kesiswaan'))->name('osis-kesiswaan');

// Alias rute lama agar kompatibel
Route::get('/kategori-berita', fn() => redirect()->route('admin.berita'));
Route::get('/kategori-kegiatan', fn() => redirect()->route('admin.kalender-akademik'));

// 6. TEFA & Karya Siswa
Route::get('/tefa-bengkel', [TefaBengkelController::class, 'index'])->name('tefa-bengkel');
Route::put('/tefa-bengkel', [TefaBengkelController::class, 'update'])->name('tefa-bengkel.update');
Route::put('/tefa-bengkel/header', [TefaBengkelController::class, 'updateHeader'])->name('tefa-bengkel.header.update');
Route::put('/tefa-bengkel/profil', [TefaBengkelController::class, 'updateProfil'])->name('tefa-bengkel.profil.update');
Route::put('/tefa-bengkel/layanan', [TefaBengkelController::class, 'updateLayanan'])->name('tefa-bengkel.layanan.update');

Route::post('/tefa-karya/kategori', [TefaKaryaController::class, 'storeKategori'])->name('tefa-karya.kategori.store');
Route::put('/tefa-karya/kategori/{kategori}', [TefaKaryaController::class, 'updateKategori'])->name('tefa-karya.kategori.update');
Route::delete('/tefa-karya/kategori/{kategori}', [TefaKaryaController::class, 'destroyKategori'])->name('tefa-karya.kategori.destroy');

Route::get('/tefa-karya', [TefaKaryaController::class, 'index'])->name('tefa-karya');
Route::put('/tefa-karya/header', [TefaKaryaController::class, 'updateHeader'])->name('tefa-karya.header.update');
Route::post('/tefa-karya', [TefaKaryaController::class, 'store'])->name('tefa-karya.store');
Route::put('/tefa-karya/{karya}', [TefaKaryaController::class, 'update'])->whereNumber('karya')->name('tefa-karya.update');
Route::delete('/tefa-karya/{karya}', [TefaKaryaController::class, 'destroy'])->whereNumber('karya')->name('tefa-karya.destroy');
Route::patch('/tefa-karya/{karya}/toggle', [TefaKaryaController::class, 'toggleStatus'])->whereNumber('karya')->name('tefa-karya.toggle');

Route::get('/kategori-karya', fn() => redirect()->route('admin.tefa-karya'));

// 7. Job Center & BKK
Route::get('/mitra-dudi', [MitraDudiController::class, 'index'])->name('mitra-dudi');
Route::put('/mitra-dudi/header', [MitraDudiController::class, 'updateHeader'])->name('mitra-dudi.header.update');
Route::post('/mitra-dudi', [MitraDudiController::class, 'store'])->name('mitra-dudi.store');
Route::put('/mitra-dudi/{mitra}', [MitraDudiController::class, 'update'])->name('mitra-dudi.update');
Route::delete('/mitra-dudi/{mitra}', [MitraDudiController::class, 'destroy'])->name('mitra-dudi.destroy');

Route::get('/lowongan-kerja', [LowonganKerjaController::class, 'index'])->name('lowongan-kerja');
Route::put('/lowongan-kerja/header', [LowonganKerjaController::class, 'updateHeader'])->name('lowongan-kerja.header.update');
Route::post('/lowongan-kerja', [LowonganKerjaController::class, 'store'])->name('lowongan-kerja.store');
Route::put('/lowongan-kerja/{lowongan}', [LowonganKerjaController::class, 'update'])->name('lowongan-kerja.update');
Route::patch('/lowongan-kerja/{lowongan}/toggle', [LowonganKerjaController::class, 'toggleStatus'])->name('lowongan-kerja.toggle');
Route::delete('/lowongan-kerja/{lowongan}', [LowonganKerjaController::class, 'destroy'])->name('lowongan-kerja.destroy');

// 8. Tracer Study
Route::get('/kode-alumni', [KodeAlumniController::class, 'index'])->name('kode-alumni');
Route::post('/kode-alumni', [KodeAlumniController::class, 'store'])->name('kode-alumni.store');
Route::put('/kode-alumni/{kodeAlumni}', [KodeAlumniController::class, 'update'])->name('kode-alumni.update');
Route::delete('/kode-alumni/{kodeAlumni}', [KodeAlumniController::class, 'destroy'])->name('kode-alumni.destroy');

Route::get('/alumni-tracer', [AlumniTracerController::class, 'index'])->name('alumni-tracer');
Route::put('/alumni-tracer/header', [AlumniTracerController::class, 'updateHeader'])->name('alumni-tracer.header.update');
Route::put('/alumni-tracer/testimoni-header', [AlumniTracerController::class, 'updateTestimoniHeader'])->name('alumni-tracer.testimoni-header.update');
Route::get('/alumni-tracer/export', [AlumniTracerController::class, 'exportExcel'])->name('alumni-tracer.export');
Route::patch('/alumni-tracer/{alumniTracer}/toggle-beranda', [AlumniTracerController::class, 'toggleBeranda'])->name('alumni-tracer.toggle-beranda');
Route::delete('/alumni-tracer/{alumniTracer}', [AlumniTracerController::class, 'destroy'])->name('alumni-tracer.destroy');

// 9. Pengaturan & Sistem
Route::get('/halaman-header', fn() => Inertia::render('Admin/ModuleScaffold', [
    'title'       => 'Sentral Header Halaman',
    'category'    => '9. Pengaturan & Sistem',
    'description' => 'Kelola gambar banner dan teks judul header untuk 10 halaman portal publik.',
]))->name('halaman-header');

Route::get('/kontak-sekolah', fn() => Inertia::render('Admin/ModuleScaffold', [
    'title'       => 'Kontak Sekolah & Medsos',
    'category'    => '9. Pengaturan & Sistem',
    'description' => 'Kelola alamat resmi, nomor telepon, WhatsApp, email, dan tautan media sosial sekolah.',
]))->name('kontak-sekolah');
