import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link } from '@inertiajs/react';
import {
    IconBook2,
    IconChevronDown,
    IconClock,
    IconDownload,
    IconEye,
    IconPhoto,
    IconShieldLock,
} from '@tabler/icons-react';

const MODULE_GUIDES = [
    {
        id: 'profil',
        title: '1. Profil Sekolah, Guru & Sarpras',
        href: '/admin/beranda',
        steps: [
            'Gunakan menu Profil Sekolah untuk memperbarui foto hero Beranda, sambutan Kepala Sekolah, Visi-Misi, Sejarah, Struktur Organisasi, Direktori Guru/GTK, dan Sarana & Prasarana.',
            'Selalu klik tombol Simpan Perubahan setelah mengedit dan periksa hasilnya di tab Pratinjau Publik.',
        ],
    },
    {
        id: 'spmb',
        title: '2. SPMB Online & Ekspor Data Dapodik',
        href: '/admin/spmb-pendaftar',
        steps: [
            'Atur gelombang pendaftaran aktif di menu Jadwal Gelombang (pastikan minimal 1 gelombang berstatus Aktif agar formulir pendaftaran publik terbuka).',
            'Sesuaikan brosur dan alur pendaftaran di Pengaturan Halaman (rincian biaya dapat disamarkan sesuai kebijakan sekolah).',
            'Pada Data Pendaftar Siswa, periksa berkas calon siswa lalu ubah status (Berkas Lengkap / Diterima / Perlu Perbaikan), cetak bukti PDF bila diperlukan, dan klik Ekspor Excel (.xlsx) untuk diserahkan ke Operator Dapodik.',
        ],
    },
    {
        id: 'academic',
        title: '3. Academic Hub (TSM, Berita, Kalender & Unduhan)',
        href: '/admin/berita',
        steps: [
            'Kelola profil Program Keahlian Teknik Sepeda Motor (TSM), Mata Pelajaran Pilihan (AKL/Komputer), serta kegiatan Ekstrakurikuler & OSIS.',
            'Publikasikan pengumuman dan liputan kegiatan sekolah melalui menu Berita & Pengumuman, lalu tambahkan agenda penting di Kalender Akademik.',
            'Pada Pusat Unduhan, unggah hanya dokumen PDF yang bersifat publik (formulir izin, tata tertib, brosur). Dokumen internal guru tetap disimpan di Google Drive sekolah.',
        ],
    },
    {
        id: 'tefa',
        title: '4. Bengkel TEFA & Portofolio Karya Siswa',
        href: '/admin/tefa-bengkel',
        steps: [
            'Perbarui deskripsi bengkel praktik TSM, jadwal operasional, serta daftar layanan servis ringan dan ganti oli pada menu Profil Bengkel TEFA (tanpa mencantumkan tarif harga).',
            'Unggah foto dokumentasi praktik bengkel, kegiatan servis luar, dan portofolio siswa pada menu Karya & Inovasi agar tampil di halaman publik.',
        ],
    },
    {
        id: 'bkk',
        title: '5. Job Center, BKK & Mitra Industri (DUDI)',
        href: '/admin/lowongan-kerja',
        steps: [
            'Tambahkan nama serta logo perusahaan rekanan (LPK Jepang, bengkel mitra, industri) di menu Mitra Industri (DUDI).',
            'Pasang pengumuman lowongan kerja di Papan Lowongan Kerja lengkap dengan kuota, kualifikasi, batas akhir lamaran, dan tautan/kontak pendaftaran mitra. Nonaktifkan lowongan yang sudah melewati batas waktu.',
        ],
    },
    {
        id: 'tracer',
        title: '6. Tracer Study Alumni & Moderasi Testimoni',
        href: '/admin/alumni-tracer',
        steps: [
            'Buat atau lihat kode akses validasi di menu Kode Alumni, lalu bagikan kode tersebut bersama tautan /tracer-study ke grup WhatsApp alumni.',
            'Setiap testimoni alumni yang masuk tidak langsung tayang di halaman depan. Periksa kelayakannya pada menu Respon & Testimoni, lalu aktifkan tombol Tampil di Beranda untuk menayangkannya.',
            'Gunakan tombol Ekspor Excel untuk mengunduh rekap sebaran lulusan sebagai dokumen pendukung akreditasi sekolah.',
        ],
    },
];

export default function Panduan({ hasManualPdf = false, manualPdfUrl = '/docs/panduan-cms-smk-pgri-gumelar.pdf' }) {
    const [openId, setOpenId] = useState('profil');

    return (
        <AdminLayout
            title="Panduan Pengguna"
            subtitle="Pedoman operasional pengelolaan konten, SOP layanan digital, dan pemantauan website SMK PGRI Gumelar."
        >
            <div className="space-y-6">
                {/* 1. Kartu Unduh User Manual Book (Full Width) */}
                <section className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#ecf3fe] border border-[#dceafe] text-[#0968f6] flex items-center justify-center shrink-0">
                            <IconBook2 size={22} stroke={1.8} />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-[#1f1f1f]">
                                Buku Panduan &amp; SOP Pengelolaan CMS (PDF)
                            </h2>
                            <p className="text-xs text-[#525252] mt-1 leading-relaxed max-w-2xl">
                                Dokumen lengkap <em>User Manual Book</em> dan Standar Operasional Prosedur (SOP) pembaruan konten serta pemeliharaan website SMK PGRI Gumelar (Program PKM-TTG Telkom University Purwokerto).
                            </p>
                        </div>
                    </div>

                    {hasManualPdf ? (
                        <a
                            href={manualPdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0968f6] hover:bg-[#0049b8] text-white text-xs font-semibold transition-colors shrink-0 shadow-xs"
                        >
                            <IconDownload size={16} />
                            <span>Unduh Buku Panduan</span>
                        </a>
                    ) : (
                        <span className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-lg bg-[#f2f4f7] border border-[#d0d5dd] text-[#525252] text-xs font-semibold shrink-0 select-none">
                            <IconClock size={15} />
                            <span>PDF Menunggu Unggahan Final</span>
                        </span>
                    )}
                </section>

                {/* 2. Panduan Cepat 6 Modul CMS (Accordion Interaktif) */}
                <section className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                    <div className="px-6 py-4 border-b border-[#e2e8f0]">
                        <h2 className="text-sm font-bold text-[#1f1f1f]">
                            Panduan Cepat Operasional 6 Modul CMS
                        </h2>
                        <p className="text-xs text-[#737373] mt-0.5">
                            Klik salah satu modul di bawah untuk membaca langkah pengelolaannya secara ringkas.
                        </p>
                    </div>

                    <div className="divide-y divide-[#f1f5f9]">
                        {MODULE_GUIDES.map((guide) => {
                            const isOpen = openId === guide.id;
                            return (
                                <div key={guide.id}>
                                    <button
                                        type="button"
                                        onClick={() => setOpenId(isOpen ? null : guide.id)}
                                        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#fafcff] transition-colors cursor-pointer"
                                    >
                                        <span className="text-sm font-semibold text-[#1f1f1f]">
                                            {guide.title}
                                        </span>
                                        <IconChevronDown
                                            size={17}
                                            className={`text-[#737373] transition-transform duration-200 shrink-0 ${
                                                isOpen ? 'rotate-180 text-[#0968f6]' : ''
                                            }`}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="px-6 pb-5 pt-1 space-y-3 bg-[#fafcff]/60">
                                            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-[#525252] leading-relaxed">
                                                {guide.steps.map((step, idx) => (
                                                    <li key={idx}>{step}</li>
                                                ))}
                                            </ol>
                                            <div className="pt-1">
                                                <Link
                                                    href={guide.href}
                                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0968f6] hover:text-[#0049b8]"
                                                >
                                                    <span>Buka modul ini →</span>
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* 3. Aturan Praktis & Tips Pemeliharaan */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-2">
                        <div className="w-9 h-9 rounded-lg bg-[#ecf3fe] text-[#0968f6] flex items-center justify-center">
                            <IconPhoto size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-[#1f1f1f]">Standar Unggah Foto</h3>
                        <p className="text-xs text-[#525252] leading-relaxed">
                            Gunakan foto berformat JPG, PNG, atau WebP yang terang dan tidak buram (maksimal 2 MB). Sistem otomatis mengompresi foto agar ringan dibuka di HP.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-2">
                        <div className="w-9 h-9 rounded-lg bg-[#ecf3fe] text-[#0968f6] flex items-center justify-center">
                            <IconEye size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-[#1f1f1f]">Cek Pratinjau Publik</h3>
                        <p className="text-xs text-[#525252] leading-relaxed">
                            Sebelum menekan tombol Simpan, gunakan tab <strong>Pratinjau Publik (Desktop &amp; Mobile)</strong> di kanan atas halaman modul untuk memastikan tampilan rapi.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-2">
                        <div className="w-9 h-9 rounded-lg bg-[#ecf3fe] text-[#0968f6] flex items-center justify-center">
                            <IconShieldLock size={18} />
                        </div>
                        <h3 className="text-sm font-bold text-[#1f1f1f]">Keamanan Akun Pengelola</h3>
                        <p className="text-xs text-[#525252] leading-relaxed">
                            Jaga kerahasiaan akun admin dan ganti kata sandi secara berkala melalui menu <strong>Kelola Profil Akun</strong> pada sudut kanan atas topbar.
                        </p>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
