import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import ScrollReveal, {
    SplitTextReveal,
    SpotlightCard,
    MagneticWrap,
} from '@/Components/Public/ScrollReveal';
import {
    IconSearch,
    IconCopy,
    IconDownload,
    IconAlertCircle,
    IconCheck,
    IconClock,
    IconFileCheck,
    IconX,
    IconInfoCircle,
    IconSchool,
    IconArrowRight,
} from '@tabler/icons-react';

export default function CekStatus({ keyword = '', pendaftar = null, searched = false }) {
    const [searchVal, setSearchVal] = useState(keyword || '');
    const [copied, setCopied] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!searchVal.trim()) return;

        router.get(
            '/spmb/cek-status',
            { q: searchVal.trim() },
            { preserveState: true, replace: true }
        );
    };

    const handleCopy = () => {
        if (!pendaftar?.nomor_registrasi) return;
        navigator.clipboard.writeText(pendaftar.nomor_registrasi);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    const formatDateIndo = (dateStr) => {
        if (!dateStr) return '-';
        try {
            const date = new Date(dateStr);
            return new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }).format(date);
        } catch {
            return dateStr;
        }
    };

    // Konfigurasi status seleksi resmi
    const getStatusConfig = (status) => {
        switch (status) {
            case 'diterima':
                return {
                    label: 'Diterima',
                    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    dotClass: 'bg-emerald-500',
                    boxClass: 'bg-emerald-50/60 border-emerald-200/80',
                    icon: <IconCheck size={28} className="text-emerald-600" stroke={2.5} />,
                    title: 'Selamat! Anda Dinyatakan Diterima',
                    desc: 'Selamat atas keberhasilan Anda bergabung dengan keluarga besar SMK PGRI Gumelar. Silakan unduh tanda bukti penerimaan dan persiapkan tahapan daftar ulang.',
                };
            case 'berkas_lengkap':
                return {
                    label: 'Berkas Lengkap',
                    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
                    dotClass: 'bg-blue-500',
                    boxClass: 'bg-blue-50/60 border-blue-200/80',
                    icon: <IconFileCheck size={28} className="text-blue-600" stroke={2.2} />,
                    title: 'Berkas Lengkap & Terverifikasi',
                    desc: 'Seluruh berkas administrasi dan data pendaftaran Anda telah lengkap serta dinyatakan valid oleh tim verifikator panitia SPMB.',
                };
            case 'perlu_perbaikan':
                return {
                    label: 'Perlu Perbaikan',
                    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
                    dotClass: 'bg-orange-500',
                    boxClass: 'bg-orange-50/60 border-orange-200/80',
                    icon: <IconAlertCircle size={28} className="text-orange-600" stroke={2.2} />,
                    title: 'Terdapat Berkas yang Perlu Diperbaiki',
                    desc: 'Panitia menemukan adanya ketidaksesuaian atau berkas yang belum jelas. Silakan hubungi kontak panitia SPMB untuk melakukan konfirmasi/perbaikan.',
                };
            case 'ditolak':
                return {
                    label: 'Ditolak',
                    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
                    dotClass: 'bg-rose-500',
                    boxClass: 'bg-rose-50/60 border-rose-200/80',
                    icon: <IconX size={28} className="text-rose-600" stroke={2.5} />,
                    title: 'Belum Memenuhi Syarat Seleksi',
                    desc: 'Mohon maaf, Anda belum memenuhi kualifikasi penerimaan peserta didik baru pada gelombang seleksi ini. Tetap semangat dan jangan putus asa.',
                };
            case 'menunggu_verifikasi':
            default:
                return {
                    label: 'Menunggu Verifikasi',
                    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
                    dotClass: 'bg-amber-500',
                    boxClass: 'bg-amber-50/60 border-amber-200/80',
                    icon: <IconClock size={28} className="text-amber-600" stroke={2.2} />,
                    title: 'Sedang Menunggu Verifikasi',
                    desc: 'Formulir pendaftaran dan berkas Anda telah tercatat dan sedang dalam antrean verifikasi oleh panitia SPMB. Silakan periksa status secara berkala.',
                };
        }
    };

    const statusConfig = pendaftar ? getStatusConfig(pendaftar.status_pendaftaran) : null;

    return (
        <PublicLayout title="Cek Status Pendaftaran - SPMB">
            <div className="bg-[#F8FAFC] min-h-screen py-12 sm:py-20 font-body">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                    {/* Header Halaman Utama */}
                    <div className="text-center space-y-2">
                        <ScrollReveal immediate variant="fade-up" delay={40}>
                            <span className="font-badge text-xs uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                Penerimaan Peserta Didik Baru
                            </span>
                        </ScrollReveal>
                        <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#1f1f1f] tracking-tight">
                            <SplitTextReveal immediate baseDelay={90} stagger={35}>
                                Cek Status <span className="text-[#4F6DF5]">Pendaftaran Calon Siswa</span>
                            </SplitTextReveal>
                        </h1>
                        <ScrollReveal immediate variant="fade-up" delay={160}>
                            <p className="text-xs sm:text-sm text-[#525252] max-w-lg mx-auto leading-relaxed">
                                Pantau proses verifikasi berkas dan hasil seleksi SPMB SMK PGRI Gumelar secara langsung dan transparan.
                            </p>
                        </ScrollReveal>
                    </div>

                    {/* Card Form Pencarian */}
                    <ScrollReveal immediate variant="scale-up" delay={200} distance={14}>
                        <div className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xl shadow-slate-200/50 p-6 sm:p-8">
                        <form onSubmit={handleSearch} className="space-y-4">
                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f]">
                                Masukkan Nomor Registrasi atau NISN Calon Siswa:
                            </label>

                            <div className="relative flex flex-col sm:flex-row items-center gap-3">
                                <div className="relative w-full">
                                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                        <IconSearch size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        value={searchVal}
                                        onChange={(e) => setSearchVal(e.target.value)}
                                        placeholder="Contoh: SPMB-2026-0001 atau 1234567890"
                                        className="w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-[#e2e8f0] rounded-2xl text-xs sm:text-sm text-[#1f1f1f] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6DF5]/30 focus:border-[#4F6DF5] transition"
                                        autoFocus
                                    />
                                </div>

                                <MagneticWrap strength={0.2} className="w-full sm:w-auto">
                                    <button
                                        type="submit"
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] active:bg-[#3B5BDB] text-white font-body text-xs sm:text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all shrink-0 cursor-pointer"
                                    >
                                        <span>Cari Status</span>
                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                            <IconArrowRight size={15} stroke={2.4} />
                                        </span>
                                    </button>
                                </MagneticWrap>
                            </div>

                            <p className="text-[11px] text-[#525252] flex items-center gap-1.5 pt-1">
                                <IconInfoCircle size={14} className="text-[#4F6DF5] shrink-0" />
                                <span>Nomor registrasi tertera pada bukti formulir pendaftaran saat awal Anda mendaftar.</span>
                            </p>
                        </form>
                    </div>
                    </ScrollReveal>

                    {/* Hasil Pencarian: Data Ditemukan */}
                    {searched && pendaftar && statusConfig && (
                        <ScrollReveal immediate variant="fade-up" delay={60} distance={16}>
                        <SpotlightCard className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xl shadow-slate-200/50 p-6 sm:p-10 space-y-6 animate-fadeIn">
                            {/* Kotak Status Utama */}
                            <div className={`p-5 sm:p-6 rounded-2xl border ${statusConfig.boxClass} flex flex-col sm:flex-row items-start sm:items-center gap-4`}>
                                <div className="p-3 bg-white rounded-2xl shadow-sm shrink-0 border border-slate-100">
                                    {statusConfig.icon}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-heading text-base sm:text-lg font-bold text-[#1f1f1f]">
                                            {statusConfig.title}
                                        </h3>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold border ${statusConfig.badgeClass} font-badge`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dotClass}`} />
                                            <span>{statusConfig.label}</span>
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-[#525252] leading-relaxed">
                                        {statusConfig.desc}
                                    </p>
                                </div>
                            </div>

                            {/* Kotak Nomor Registrasi */}
                            <div className="p-4 sm:p-5 rounded-2xl bg-[#EEF2FF]/70 border border-[#4F6DF5]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <span className="font-badge text-[11px] font-semibold text-[#4F6DF5] uppercase tracking-wider block">
                                        Nomor Registrasi Resmi
                                    </span>
                                    <span className="font-badge text-lg sm:text-xl font-bold text-[#4F6DF5] tracking-wide select-all">
                                        {pendaftar.nomor_registrasi}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white hover:bg-[#EEF2FF] text-[#4F6DF5] border border-[#4F6DF5]/25 shadow-xs transition cursor-pointer"
                                    title="Salin Nomor Registrasi"
                                >
                                    <IconCopy size={14} />
                                    <span>{copied ? 'Tersalin!' : 'Salin Nomor'}</span>
                                </button>
                            </div>

                            {/* Rincian Terstruktur Data Calon Siswa */}
                            <div className="bg-[#F8FAFC] rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 space-y-4">
                                <h4 className="font-heading text-xs sm:text-sm font-bold text-[#1f1f1f] flex items-center gap-2 pb-2 border-b border-[#e2e8f0]">
                                    <span className="w-1.5 h-3.5 bg-[#4F6DF5] rounded-full" />
                                    <span>Rincian Data Pendaftar</span>
                                </h4>

                                <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden divide-y divide-[#e2e8f0]">
                                    {/* Baris 1: Nama & Jurusan */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                        <div className="p-3.5 flex flex-col justify-center">
                                            <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Nama Lengkap Siswa</span>
                                            <span className="text-sm font-bold text-[#1f1f1f] mt-0.5">{pendaftar.nama_lengkap_siswa}</span>
                                        </div>
                                        <div className="p-3.5 flex flex-col justify-center bg-[#EEF2FF]/30">
                                            <span className="text-[11px] font-medium text-[#4F6DF5] uppercase tracking-wide">Pilihan Program Keahlian</span>
                                            <span className="text-sm font-bold text-[#4F6DF5] mt-0.5">{pendaftar.pilihan_program_keahlian}</span>
                                        </div>
                                    </div>

                                    {/* Baris 2: NISN & Gelombang */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                        <div className="p-3.5 flex flex-col justify-center">
                                            <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">NISN Siswa</span>
                                            <span className="text-sm font-semibold text-[#1f1f1f] font-mono mt-0.5">{pendaftar.nisn_siswa || '-'}</span>
                                        </div>
                                        <div className="p-3.5 flex flex-col justify-center">
                                            <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Gelombang SPMB</span>
                                            <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">
                                                {pendaftar.spmb_gelombang?.nama_gelombang || 'Gelombang Aktif'} ({pendaftar.spmb_gelombang?.tahun_ajaran || '-'})
                                            </span>
                                        </div>
                                    </div>

                                    {/* Baris 3: Asal Sekolah & Waktu Daftar */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                        <div className="p-3.5 flex flex-col justify-center">
                                            <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Asal Sekolah SMP/MTs</span>
                                            <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{pendaftar.asal_sekolah_smp || '-'}</span>
                                        </div>
                                        <div className="p-3.5 flex flex-col justify-center">
                                            <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Waktu Pendaftaran</span>
                                            <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{formatDateIndo(pendaftar.created_at)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Tombol Tindakan */}
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                <MagneticWrap strength={0.2} className="w-full sm:w-auto">
                                    <a
                                        href={`/spmb/bukti/${pendaftar.nomor_registrasi}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] active:bg-[#3B5BDB] text-white font-body text-xs sm:text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                    >
                                        <span>Cetak Ulang Tanda Bukti (PDF)</span>
                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                            <IconDownload size={15} stroke={2.4} />
                                        </span>
                                    </a>
                                </MagneticWrap>

                                <Link
                                    href="/spmb"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 hover:bg-slate-50 text-[#1f1f1f] transition"
                                >
                                    <span>Kembali ke Beranda SPMB</span>
                                </Link>
                            </div>
                        </SpotlightCard>
                        </ScrollReveal>
                    )}

                    {/* Hasil Pencarian: Data Tidak Ditemukan */}
                    {searched && !pendaftar && (
                        <ScrollReveal immediate variant="scale-up" delay={60}>
                        <div className="bg-white rounded-3xl border border-rose-200 shadow-xl shadow-rose-100/50 p-6 sm:p-10 text-center space-y-4 animate-fadeIn">
                            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-500 border border-rose-200 flex items-center justify-center mx-auto">
                                <IconAlertCircle size={28} />
                            </div>
                            <div className="space-y-1">
                                <h3 className="font-heading text-lg font-bold text-[#1f1f1f]">
                                    Data Pendaftar Tidak Ditemukan
                                </h3>
                                <p className="text-xs sm:text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
                                    Tidak ditemukan data pendaftaran dengan kata kunci: <strong className="text-rose-600 font-mono font-bold">"{keyword}"</strong>.
                                </p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#e2e8f0] text-left text-xs text-[#525252] max-w-md mx-auto space-y-1.5">
                                <span className="font-semibold text-[#1f1f1f] block">Petunjuk Pencarian:</span>
                                <ul className="list-disc list-inside space-y-1 pl-1">
                                    <li>Pastikan format nomor registrasi sesuai (contoh: <strong>SPMB-2026-0001</strong>).</li>
                                    <li>Jika menggunakan NISN, pastikan terdiri dari 10 digit angka tanpa spasi.</li>
                                    <li>Jika belum mendaftar, silakan isi <Link href="/spmb/daftar" className="text-[#4F6DF5] underline font-semibold">Formulir Pendaftaran Online</Link>.</li>
                                </ul>
                            </div>
                        </div>
                        </ScrollReveal>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
