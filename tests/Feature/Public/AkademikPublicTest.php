<?php

namespace Tests\Feature\Public;

use App\Models\Berita;
use App\Models\KategoriBerita;
use App\Models\KalenderAkademik;
use App\Models\KategoriKegiatan;
use App\Models\KegiatanKesiswaan;
use App\Models\KategoriKesiswaan;
use App\Models\MapelPilihan;
use App\Models\ProgramKeahlian;
use App\Models\UnduhanPublik;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AkademikPublicTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_jurusan_dapat_diakses(): void
    {
        ProgramKeahlian::create([
            'nama_program_keahlian' => 'Teknik dan Bisnis Sepeda Motor',
            'deskripsi_jurusan'     => 'Program keahlian otomotif roda dua.',
            'foto_jurusan'          => '/images/tbsm.jpg',
            'poin_kompetensi'       => ['Perawatan Sepeda Motor', 'Pemeriksaan dan Perbaikan'],
            'prospek_karier'        => 'Mekanik Sepeda Motor',
            'urutan_tampil'         => 1,
        ]);

        $response = $this->get('/jurusan');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/Jurusan')
            ->has('jurusan', 1)
        );
    }

    public function test_halaman_mapel_pilihan_dapat_diakses(): void
    {
        MapelPilihan::create([
            'nama_mapel' => 'Perawatan Kelistrikan Injeksi',
            'deskripsi'  => 'Mempelajari sistem EFI.',
            'materi'     => 'Dasar Injeksi\nSensor EFI',
            'is_aktif'   => true,
            'urutan'     => 1,
        ]);

        $response = $this->get('/mapel-pilihan');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/MapelPilihan')
            ->has('mapel', 1)
        );
    }

    public function test_halaman_ekstrakurikuler_dapat_diakses(): void
    {
        $kategori = KategoriKesiswaan::create([
            'nama_kategori' => 'Olahraga',
            'slug_kategori' => 'olahraga',
        ]);

        KegiatanKesiswaan::create([
            'kategori_kesiswaan_id' => $kategori->id,
            'nama_kegiatan'         => 'Futsal Club',
            'deskripsi'             => 'Latihan futsal rutin.',
            'jadwal_lokasi'         => 'Sabtu 15.30',
            'is_aktif'              => true,
            'urutan'                => 1,
        ]);

        $response = $this->get('/ekstrakurikuler');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/Kesiswaan')
            ->has('kegiatans', 1)
            ->has('kategoris', 1)
        );
    }

    public function test_halaman_berita_dan_detail_dapat_diakses(): void
    {
        $kategori = KategoriBerita::create([
            'nama_kategori' => 'Kegiatan Sekolah',
            'slug_kategori' => 'kegiatan-sekolah',
        ]);

        $berita = Berita::create([
            'kategori_berita_id'   => $kategori->id,
            'judul_berita'         => 'Peringatan Hari Kemerdekaan',
            'slug_berita'          => 'peringatan-hari-kemerdekaan',
            'gambar_sampul_berita' => '/images/berita.jpg',
            'isi_konten_berita'    => 'Perayaan meriah HUT RI.',
            'tanggal_publikasi'    => '2026-08-17',
            'status_publikasi'     => true,
        ]);

        $response = $this->get('/berita');
        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/Berita')
            ->has('beritas.data', 1)
        );

        $responseDetail = $this->get('/berita/peringatan-hari-kemerdekaan');
        $responseDetail->assertStatus(200);
        $responseDetail->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/BeritaDetail')
            ->where('berita.judul_berita', 'Peringatan Hari Kemerdekaan')
        );
    }

    public function test_halaman_kalender_akademik_dapat_diakses(): void
    {
        $kategori = KategoriKegiatan::create([
            'nama_kategori' => 'Ujian',
        ]);

        KalenderAkademik::create([
            'kategori_kegiatan_id' => $kategori->id,
            'nama_kegiatan'        => 'Ujian Tengah Semester',
            'tanggal_kegiatan'     => '2026-10-10',
            'jam_mulai'            => '08:00',
            'jam_selesai'          => '12:00',
            'lokasi_kegiatan'      => 'Ruang Kelas',
            'deskripsi_kegiatan'   => 'Pelaksanaan UTS gasal.',
        ]);

        $response = $this->get('/kalender');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/Kalender')
            ->has('kegiatans', 1)
        );
    }

    public function test_halaman_unduhan_publik_terpisah_dapat_diakses(): void
    {
        UnduhanPublik::create([
            'nama_dokumen'     => 'Kalender Pendidikan 2026/2027',
            'file_dokumen_pdf' => '/documents/kaldik.pdf',
        ]);

        $response = $this->get('/unduhan');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Public/Akademik/Unduhan')
            ->has('unduhans', 1)
        );
    }

    public function test_parameter_array_query_pada_publik_akademik_tidak_error(): void
    {
        $this->get('/berita?q[]=test&kategori[]=umum')->assertOk();
        $this->get('/unduhan?q[]=kalender')->assertOk();
        $this->get('/ekstrakurikuler?kategori[]=1')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Akademik/Kesiswaan')
                ->where('kategori_aktif', null)
            );
    }
}
