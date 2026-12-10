<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Public\AkademikController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\SpmbController;
use App\Http\Controllers\Public\TracerStudyController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes (Publik Website SMK PGRI Gumelar)
|--------------------------------------------------------------------------
*/

// Rute Awal Publik: Beranda Resmi SMK PGRI Gumelar
Route::get('/', [HomeController::class, 'index'])->name('home');

// Rute Profil Sekolah
Route::get('/profil/tentang', [HomeController::class, 'tentang'])->name('profil.tentang');
Route::get('/profil/sejarah', [HomeController::class, 'sejarah'])->name('profil.sejarah');
Route::get('/profil/struktur', [HomeController::class, 'struktur'])->name('profil.struktur');
Route::get('/profil/guru', [HomeController::class, 'guru'])->name('profil.guru');
Route::get('/profil/sarpras', [HomeController::class, 'sarpras'])->name('profil.sarpras');

// Modul Akademik Publik
Route::get('/jurusan', [AkademikController::class, 'jurusan'])->name('akademik.jurusan');
Route::get('/akademik/jurusan', [AkademikController::class, 'jurusan']);
Route::get('/mapel-pilihan', [AkademikController::class, 'mapelPilihan'])->name('akademik.mapel-pilihan');
Route::get('/akademik/mapel-pilihan', [AkademikController::class, 'mapelPilihan']);
Route::get('/ekstrakurikuler', [AkademikController::class, 'kesiswaan'])->name('akademik.kesiswaan');
Route::get('/kesiswaan', [AkademikController::class, 'kesiswaan']);
Route::get('/akademik/kesiswaan', [AkademikController::class, 'kesiswaan']);
Route::get('/berita', [AkademikController::class, 'berita'])->name('akademik.berita');
Route::get('/akademik/berita', [AkademikController::class, 'berita']);
Route::get('/berita/{slug}', [AkademikController::class, 'beritaDetail'])->name('akademik.berita.detail');
Route::get('/kalender', [AkademikController::class, 'kalender'])->name('akademik.kalender');
Route::get('/akademik/kalender', [AkademikController::class, 'kalender']);
Route::get('/unduhan', [AkademikController::class, 'unduhan'])->name('akademik.unduhan');
Route::get('/akademik/unduhan', [AkademikController::class, 'unduhan']);
// Modul Unduhan & Akademik lanjut
Route::get('/unduhan/{id}/download', [AkademikController::class, 'downloadUnduhan'])->name('akademik.unduhan.download');

// Modul TEFA & Karya Siswa Publik
Route::get('/tefa', [HomeController::class, 'tefa'])->name('tefa.index');
Route::get('/karya', [HomeController::class, 'karya'])->name('karya.index');

// Modul Bursa Kerja Khusus (BKK) Publik
Route::get('/bkk', [HomeController::class, 'bkk'])->name('bkk.index');

// Modul SPMB (PPDB Online) Publik
Route::prefix('spmb')->name('spmb.')->group(function () {
    Route::get('/', [SpmbController::class, 'index'])->name('index');
    Route::get('/unduh-brosur', [SpmbController::class, 'unduhBrosur'])->name('unduh-brosur');
    Route::get('/daftar', [SpmbController::class, 'daftar'])->name('daftar');
    Route::post('/daftar', [SpmbController::class, 'store'])->name('store');
    Route::get('/sukses/{nomor_registrasi}', [SpmbController::class, 'sukses'])->name('sukses');
    Route::get('/bukti/{nomor_registrasi}', [SpmbController::class, 'cetakBukti'])->name('cetak-bukti');
    Route::get('/cek-status', [SpmbController::class, 'cekStatus'])->name('cek-status');
});

// Modul Tracer Study Alumni Publik
Route::prefix('tracer-study')->name('tracer-study.')->group(function () {
    Route::get('/', [TracerStudyController::class, 'index'])->name('index');
    Route::post('/verify-passkey', [TracerStudyController::class, 'verifyPasskey'])->name('verify-passkey');
    Route::post('/', [TracerStudyController::class, 'store'])->name('store');
});

/*
|--------------------------------------------------------------------------
| Dashboard & Profil Pengguna (Breeze)
|--------------------------------------------------------------------------
*/
// Rute Dashboard Resmi: /admin/dashboard
Route::get('/admin/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

// Auto-redirect /dashboard & /admin ke /admin/dashboard
Route::get('/dashboard', fn() => redirect()->route('dashboard'))->middleware('auth');
Route::get('/admin', fn() => redirect()->route('dashboard'))->middleware('auth');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

/*
|--------------------------------------------------------------------------
| Autentikasi Breeze (Login, Register, Logout, dll)
|--------------------------------------------------------------------------
*/
require __DIR__.'/auth.php';

/*
|--------------------------------------------------------------------------
| Panel Admin CMS (routes/admin.php)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function () {
    require __DIR__.'/admin.php';
});
