import React, { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import SpmbContent from '@/Components/Public/SpmbContent';
import ScrollReveal, { MagneticWrap } from '@/Components/Public/ScrollReveal';
import { IconAlertCircle, IconDownload, IconX } from '@tabler/icons-react';

export default function SpmbIndex({
    halaman,
    gelombang_aktif: gelombangAktif,
    semua_gelombang: semuaGelombang = [],
}) {
    const { props } = usePage();
    const flashError = props?.flash?.error || '';
    const [closedNotice, setClosedNotice] = useState(flashError);

    useEffect(() => {
        if (flashError) {
            setClosedNotice(flashError);
        }
    }, [flashError]);

    useEffect(() => {
        if (!closedNotice) {
            document.body.style.overflow = '';
            return undefined;
        }
        document.body.style.overflow = 'hidden';
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setClosedNotice('');
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [closedNotice]);

    const hasOpenWave = Boolean(
        gelombangAktif || semuaGelombang.some((item) => Boolean(item?.status_gelombang_buka))
    );

    const handleDaftarClick = (e) => {
        if (hasOpenWave) return;
        e.preventDefault();
        setClosedNotice(
            'Mohon maaf, saat ini belum ada gelombang pendaftaran yang dibuka sehingga belum bisa melakukan pendaftaran.'
        );
    };

    return (
        <PublicLayout title="Informasi PPDB Online" transparentNavbar={true}>
            <SpmbContent
                halaman={halaman}
                gelombang_aktif={gelombangAktif}
                semua_gelombang={semuaGelombang}
                onDaftarClick={handleDaftarClick}
            />

            {/* MODAL PEMBERITAHUAN SAAT GELOMBANG BELUM DIBUKA */}
            {closedNotice && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="spmb-closed-title"
                    onClick={() => setClosedNotice('')}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
                >
                    <ScrollReveal immediate variant="scale-up" duration={320} className="w-full max-w-md">
                        <div
                            onClick={(e) => e.stopPropagation()}
                            style={{ maxWidth: '28rem' }}
                            className="relative w-full max-w-md rounded-2xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-4"
                        >
                        <button
                            type="button"
                            onClick={() => setClosedNotice('')}
                            aria-label="Tutup pemberitahuan"
                            className="absolute top-4 right-4 w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer"
                        >
                            <IconX size={18} />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                            <IconAlertCircle size={24} stroke={2} />
                        </div>

                        <div className="space-y-1.5">
                            <span className="font-badge text-[11px] uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                Informasi Pendaftaran
                            </span>
                            <h3
                                id="spmb-closed-title"
                                className="font-heading text-lg sm:text-xl font-bold text-[#1f1f1f]"
                            >
                                Pendaftaran Belum Dibuka
                            </h3>
                            <p className="font-body text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {closedNotice}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                            {halaman?.file_brosur_pdf && (
                                <a
                                    href="/spmb/unduh-brosur"
                                    download={halaman.file_brosur_pdf.split('/').pop()}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:border-[#4F6DF5] text-xs font-semibold text-slate-700 hover:text-[#4F6DF5] font-body transition"
                                >
                                    <IconDownload size={14} />
                                    <span>Unduh Brosur</span>
                                </a>
                            )}
                            <MagneticWrap strength={0.2}>
                                <button
                                    type="button"
                                    onClick={() => setClosedNotice('')}
                                    className="px-5 py-2 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white text-xs sm:text-sm font-semibold font-body shadow-md shadow-[#4F6DF5]/25 transition cursor-pointer"
                                >
                                    Mengerti
                                </button>
                            </MagneticWrap>
                        </div>
                        </div>
                    </ScrollReveal>
                </div>
            )}
        </PublicLayout>
    );
}
