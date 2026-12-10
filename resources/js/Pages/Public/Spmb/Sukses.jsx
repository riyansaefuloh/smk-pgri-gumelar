import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import ScrollReveal, {
    SplitTextReveal,
    SpotlightCard,
    MagneticWrap,
} from '@/Components/Public/ScrollReveal';
import {
    IconCheck,
    IconCopy,
    IconDownload,
    IconHome,
    IconFileText,
} from '@tabler/icons-react';

export default function Sukses({ pendaftar }) {
    const [copied, setCopied] = useState(false);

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

    return (
        <PublicLayout title="Pendaftaran Berhasil - SPMB">
            <div className="bg-[#F8FAFC] min-h-screen py-12 sm:py-20 font-body">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    <ScrollReveal immediate variant="scale-up" delay={60} duration={480}>
                    <SpotlightCard className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xl shadow-slate-200/50 p-6 sm:p-10 text-center space-y-6">
                        {/* Ikon Centang Sukses */}
                        <ScrollReveal immediate variant="scale-up" delay={140}>
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
                                <IconCheck size={36} stroke={3} />
                            </div>
                        </ScrollReveal>

                        {/* Judul & Deskripsi */}
                        <div className="space-y-2">
                            <ScrollReveal immediate variant="fade-up" delay={180}>
                                <span className="font-badge text-xs uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                    Pendaftaran Berhasil Dikirim
                                </span>
                            </ScrollReveal>
                            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1f1f1f] tracking-tight">
                                <SplitTextReveal immediate baseDelay={220} stagger={35}>
                                    Selamat! Formulir Anda <span className="text-[#4F6DF5]">Tercatat</span>
                                </SplitTextReveal>
                            </h1>
                            <ScrollReveal immediate variant="fade-up" delay={280}>
                                <p className="text-xs sm:text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
                                    Terima kasih telah mendaftar di SMK PGRI Gumelar. Data pendaftaran Anda telah tercatat di sistem kami dan sedang menunggu proses verifikasi berkas oleh panitia SPMB.
                                </p>
                            </ScrollReveal>
                        </div>

                        {/* Kotak Nomor Registrasi */}
                        <ScrollReveal immediate variant="fade-up" delay={320}>
                        <div className="p-5 rounded-2xl bg-[#EEF2FF]/70 border border-[#4F6DF5]/20 text-left space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="font-badge text-xs font-semibold text-[#4F6DF5] uppercase tracking-wider">
                                    Nomor Registrasi Anda
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 font-badge">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                    <span>Menunggu Verifikasi</span>
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#e2e8f0]">
                                <span className="font-badge text-base sm:text-xl font-bold text-[#4F6DF5] tracking-wide select-all">
                                    {pendaftar?.nomor_registrasi || 'SPMB-2026-XXXX'}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF2FF] hover:bg-[#4F6DF5]/15 text-[#4F6DF5] transition"
                                    title="Salin Nomor Registrasi"
                                >
                                    <IconCopy size={14} />
                                    <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                                </button>
                            </div>
                            <p className="text-[11px] text-[#525252]">
                                Simpan nomor registrasi ini untuk memeriksa status seleksi dan mencetak kartu bukti pendaftaran.
                            </p>
                        </div>
                        </ScrollReveal>

                        {/* Ringkasan Calon Siswa */}
                        <ScrollReveal immediate variant="fade-up" delay={380}>
                        <div className="bg-[#F8FAFC] rounded-2xl p-4 sm:p-5 text-left text-xs sm:text-sm space-y-2.5 border border-[#e2e8f0]">
                            <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                                <span className="text-[#525252]">Nama Calon Siswa:</span>
                                <span className="font-semibold text-[#1f1f1f]">{pendaftar?.nama_lengkap_siswa || '-'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                                <span className="text-[#525252]">Program Keahlian:</span>
                                <span className="font-semibold text-[#4F6DF5]">{pendaftar?.pilihan_program_keahlian || '-'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-[#e2e8f0]">
                                <span className="text-[#525252]">Gelombang SPMB:</span>
                                <span className="font-medium text-[#1f1f1f]">
                                    {pendaftar?.spmb_gelombang?.nama_gelombang || 'Gelombang Aktif'} ({pendaftar?.spmb_gelombang?.tahun_ajaran || '2026/2027'})
                                </span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="text-[#525252]">Waktu Pendaftaran:</span>
                                <span className="font-medium text-[#1f1f1f]">{formatDateIndo(pendaftar?.created_at)}</span>
                            </div>
                        </div>
                        </ScrollReveal>

                        {/* Tombol Aksi Sesuai Format UI Publik */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                            <MagneticWrap strength={0.2} className="w-full sm:w-auto">
                                <a
                                    href={`/spmb/bukti/${pendaftar?.nomor_registrasi}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] active:bg-[#3B5BDB] text-white font-body text-xs sm:text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                >
                                    <span>Cetak Tanda Bukti (PDF)</span>
                                    <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                        <IconDownload size={15} stroke={2.4} />
                                    </span>
                                </a>
                            </MagneticWrap>

                            <Link
                                href="/spmb"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 hover:bg-slate-50 text-[#1f1f1f] transition"
                            >
                                <IconHome size={15} />
                                <span>Kembali ke Beranda SPMB</span>
                            </Link>
                        </div>
                    </SpotlightCard>
                    </ScrollReveal>
                </div>
            </div>
        </PublicLayout>
    );
}
