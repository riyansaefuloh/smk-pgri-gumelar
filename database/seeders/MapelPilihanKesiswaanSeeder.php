<?php

namespace Database\Seeders;

use App\Models\HalamanHeader;
use App\Models\KategoriKesiswaan;
use App\Models\KegiatanKesiswaan;
use App\Models\MapelPilihan;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MapelPilihanKesiswaanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Header Halaman Publik
        HalamanHeader::updateOrCreate(
            ['kode_halaman' => 'mapel_pilihan'],
            [
                'judul_header'    => 'Temukan Minat dan Kembangkan Keahlian Pilihanmu',
                'subjudul_header' => 'Kurikulum Merdeka Fase F (Kelas XI & XII) menghadirkan mata pelajaran pilihan untuk membekali siswa Teknik Sepeda Motor dengan keahlian bisnis dan teknologi digital.',
            ]
        );

        HalamanHeader::updateOrCreate(
            ['kode_halaman' => 'kesiswaan'],
            [
                'judul_header'    => 'Wadah Pengembangan Diri, Karakter & Kepemimpinan Siswa',
                'subjudul_header' => 'SMK PGRI Gumelar mewadahi berbagai kegiatan kesiswaan mulai dari OSIS, ekstrakurikuler minat bakat, hingga projek penguatan karakter Profil Pelajar Pancasila (P5).',
            ]
        );

        // 2. Data Mata Pelajaran Pilihan
        $mapels = [
            [
                'nama_mapel'    => 'Akuntansi Keuangan Lembaga (AKL)',
                'slug'          => 'akuntansi-keuangan-lembaga',
                'deskripsi'     => 'Membekali siswa konsentrasi keahlian Teknik Sepeda Motor dengan keahlian tata kelola keuangan praktis, pencatatan kas bengkel, dan pengelolaan toko suku cadang.',
                'materi'        => "Pembukuan & Arus Kas Bengkel (pencatatan pemasukan jasa servis dan belanja harian)\nManajemen Stok Onderdil & Suku Cadang (kartu stok barang dan batas minimum persediaan)\nAdministrasi Nota, Faktur & Kuitansi Garansi Servis Resmi",
                'prospek_karir' => 'Wirausaha Bengkel Mandiri, Kasir & Staff Administrasi Bengkel Resmi (AHASS/Umum), Pengelola Toko Onderdil, dan Staf Keuangan Bengkel.',
                'urutan'        => 1,
                'is_aktif'      => true,
            ],
            [
                'nama_mapel'    => 'Aplikasi Komputer & Coding Dasar',
                'slug'          => 'aplikasi-komputer-dan-coding-dasar',
                'deskripsi'     => 'Mempersiapkan siswa agar adaptif dengan digitalisasi industri perbengkelan modern, pengolahan laporan spreadsheet, materi promosi online, dan kasir POS.',
                'materi'        => "Pengolahan Data & Laporan Spreadsheet (Excel/Google Sheets untuk inventaris dan servis)\nDesain Materi Promosi & Pemasaran Media Sosial Bengkel (Canva & WhatsApp Bisnis)\nPengoperasian Sistem Kasir Digital (POS Barcode) & Dasar Logika Pemrograman",
                'prospek_karir' => 'Operator Komputer Perkantoran, Admin Servis & Digital Marketing Bengkel, Staf Entry Data Industri, dan Teknisi IT Dasar Perusahaan.',
                'urutan'        => 2,
                'is_aktif'      => true,
            ],
        ];

        foreach ($mapels as $m) {
            MapelPilihan::updateOrCreate(
                ['slug' => $m['slug']],
                $m
            );
        }

        // 3. Kategori Dinamis Kesiswaan
        $kategoriList = [
            'Organisasi (OSIS)' => 'organisasi-osis',
            'Ekstrakurikuler'   => 'ekstrakurikuler',
            'Kokurikuler (P5)'  => 'kokurikuler-p5',
        ];

        $kategoriMap = [];
        foreach ($kategoriList as $nama => $slug) {
            $kat = KategoriKesiswaan::firstOrCreate(
                ['nama_kategori' => $nama],
                ['slug_kategori' => $slug]
            );
            $kategoriMap[$slug] = $kat->id;
        }

        // 4. Data Kegiatan Kesiswaan
        $kegiatans = [
            [
                'kategori_kesiswaan_id' => $kategoriMap['organisasi-osis'] ?? null,
                'kategori'              => 'osis',
                'nama_kegiatan'         => 'OSIS SMK PGRI Gumelar',
                'deskripsi'             => 'Induk kepemimpinan dan wadah aspirasi siswa dalam mengembangkan karakter mandiri, santun, disiplin, berjiwa wirausaha, dan aktif berorganisasi.',
                'jadwal_lokasi'         => 'Ruang OSIS / Kampus SMK PGRI Gumelar',
                'urutan'                => 1,
                'is_aktif'              => true,
            ],
            [
                'kategori_kesiswaan_id' => $kategoriMap['ekstrakurikuler'] ?? null,
                'kategori'              => 'ekstrakurikuler',
                'nama_kegiatan'         => 'Gerakan Pramuka (Gugus Depan)',
                'deskripsi'             => 'Ekstrakurikuler wajib untuk menumbuhkan kemandirian mental, kepanduan, kecintaan lingkungan, dan jiwa gotong royong.',
                'jadwal_lokasi'         => 'Setiap Jumat (13.30 – 15.30 WIB), Lapangan Sekolah',
                'urutan'                => 2,
                'is_aktif'              => true,
            ],
            [
                'kategori_kesiswaan_id' => $kategoriMap['ekstrakurikuler'] ?? null,
                'kategori'              => 'ekstrakurikuler',
                'nama_kegiatan'         => 'Palang Merah Remaja (PMR Wira)',
                'deskripsi'             => 'Pelatihan pertolongan pertama pada kecelakaan (P3K keselamatan kerja bengkel), tanggap darurat bencana, donor darah, dan kebersihan sekolah.',
                'jadwal_lokasi'         => 'Setiap Sabtu (09.00 – 11.00 WIB), Ruang UKS',
                'urutan'                => 3,
                'is_aktif'              => true,
            ],
            [
                'kategori_kesiswaan_id' => $kategoriMap['ekstrakurikuler'] ?? null,
                'kategori'              => 'ekstrakurikuler',
                'nama_kegiatan'         => 'Klub Bola Voli & Futsal',
                'deskripsi'             => 'Pembinaan kebugaran fisik mekanik muda, sportivitas, dan persiapan turnamen olahraga antarpelajar se-Banyumas.',
                'jadwal_lokasi'         => 'Selasa & Kamis sore, Lapangan Olahraga',
                'urutan'                => 4,
                'is_aktif'              => true,
            ],
            [
                'kategori_kesiswaan_id' => $kategoriMap['kokurikuler-p5'] ?? null,
                'kategori'              => 'kokurikuler',
                'nama_kegiatan'         => 'Projek P5: Servis Peduli Warga & Limbah Bengkel',
                'deskripsi'             => 'Aksi nyata penguatan Profil Pelajar Pancasila melalui servis motor gratis untuk warga sekitar dan edukasi penanganan limbah oli bekas ramah lingkungan.',
                'jadwal_lokasi'         => 'Bengkel Praktik TSM & Lingkungan Sekolah',
                'urutan'                => 5,
                'is_aktif'              => true,
            ],
        ];

        foreach ($kegiatans as $k) {
            KegiatanKesiswaan::updateOrCreate(
                ['nama_kegiatan' => $k['nama_kegiatan']],
                $k
            );
        }
    }
}
