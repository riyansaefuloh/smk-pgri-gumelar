import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    IconCreditCard,
    IconExternalLink,
    IconClock,
} from '@tabler/icons-react';

export default function SistemTerkait({ sppUrl = '' }) {
    const hasUrl = Boolean(sppUrl && sppUrl.trim() !== '');

    return (
        <AdminLayout
            title="Sistem Terkait"
            subtitle="Akses cepat menuju aplikasi pendukung SMK PGRI Gumelar di luar Admin CMS ini."
        >
            <div className="w-full">
                <section className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs p-6 sm:p-7 space-y-5">
                    {/* Identitas Aplikasi */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-[#ecf3fe] border border-[#dceafe] text-[#0968f6] flex items-center justify-center shrink-0">
                                <IconCreditCard size={22} stroke={1.8} />
                            </div>
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-[#1f1f1f] leading-snug">
                                    Website Pembayaran SPP Online
                                </h2>
                                <p className="text-xs text-[#737373] mt-1">
                                    Program Pengmas / TTG Telkom University Purwokerto • HKI EC002026127897
                                </p>
                            </div>
                        </div>

                        <span className="self-start inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ecf3fe] text-[#0049b8] border border-[#dceafe] shrink-0">
                            Keuangan &amp; Tata Usaha
                        </span>
                    </div>

                    {/* Deskripsi Fungsi */}
                    <p className="text-sm text-[#525252] leading-relaxed">
                        Aplikasi terpisah yang digunakan oleh Tata Usaha SMK PGRI Gumelar untuk pencatatan transaksi dan pemantauan status pembayaran SPP siswa. Pengelolaan serta login administrasi keuangan dilakukan langsung pada portal tersebut.
                    </p>

                    {/* Kotak Alamat & Tombol Akses */}
                    <div className="rounded-xl bg-[#f2f4f7] border border-[#e2e8f0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                                Alamat Website
                            </div>
                            <div className="text-sm font-mono text-[#1f1f1f] mt-0.5 break-all">
                                {hasUrl ? sppUrl : 'Belum ditautkan (menunggu alamat aktif dari sekolah)'}
                            </div>
                        </div>

                        {hasUrl ? (
                            <a
                                href={sppUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0968f6] hover:bg-[#0049b8] text-white text-sm font-semibold transition-colors shrink-0 shadow-xs"
                            >
                                <span>Buka Website SPP</span>
                                <IconExternalLink size={16} />
                            </a>
                        ) : (
                            <span className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-white border border-[#d0d5dd] text-[#737373] text-xs font-semibold shrink-0 select-none">
                                <IconClock size={15} />
                                <span>Menunggu Tautan Aktif</span>
                            </span>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

