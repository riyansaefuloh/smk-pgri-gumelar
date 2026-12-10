import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { renderHeroTitle, renderKeywordTitle } from '@/Utils/textHighlight';
import ScrollReveal, {
    MagneticWrap,
    ParallaxBox,
    SplitTextReveal,
    SpotlightCard,
} from '@/Components/Public/ScrollReveal';
import {
    IconArrowRight,
    IconCalendar,
    IconChevronLeft,
    IconChevronRight,
    IconClock,
    IconDownload,
    IconSearch,
} from '@tabler/icons-react';

/**
 * Helper penyorot kata kunci pada judul menggunakan sintaks {kata} dari CMS
 */
function renderHighlightedTitle(title, defaultTitle, _keywords = [], highlightClass = 'text-blue-600') {
    const raw = title || defaultTitle;
    if (!raw) return '';
    return renderHeroTitle(raw, [], highlightClass);
}

const DEFAULT_BIAYA = [
    { komponen_biaya: 'Biaya Pendaftaran', keterangan: 'Pembayaran saat mendaftar', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Seragam Sekolah', keterangan: '1 set (menyesuaikan ketentuan)', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'SPP / Komite', keterangan: 'Pembayaran per semester', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Kegiatan Pembelajaran', keterangan: 'Praktik, uji kompetensi, dll.', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Lain-lain', keterangan: 'Disesuaikan dengan program sekolah', nominal_biaya: 'Rp. -' },
];

const DEFAULT_ALUR = [
    {
        langkah: '1',
        judul: 'Isi Formulir Pendaftaran',
        deskripsi: 'Lengkapi formulir PPDB online dengan data diri, informasi pendidikan, alamat, kontak orang tua, dan pilihan program keahlian.',
    },
    {
        langkah: '2',
        judul: 'Unggah Dokumen Persyaratan',
        deskripsi: 'Unggah dokumen yang diminta dalam format digital. Pastikan semua berkas terbaca jelas dan sesuai ketentuan sekolah.',
    },
    {
        langkah: '3',
        judul: 'Periksa dan Kirim Formulir',
        deskripsi: 'Periksa kembali data dan dokumen yang telah diisi. Jika sudah benar dan lengkap, kirim formulir pendaftaran.',
    },
    {
        langkah: '4',
        judul: 'Terima Bukti Pendaftaran',
        deskripsi: 'Setelah formulir berhasil dikirim, simpan nomor atau bukti pendaftaran sebagai referensi untuk proses selanjutnya.',
    },
    {
        langkah: '5',
        judul: 'Verifikasi oleh Sekolah',
        deskripsi: 'Panitia PPDB memeriksa kelengkapan dokumen dan kesesuaian data. Lakukan perbaikan jika ada informasi yang perlu dilengkapi.',
    },
    {
        langkah: '6',
        judul: 'Informasi Hasil Seleksi',
        deskripsi: 'Pantau pengumuman melalui kanal resmi sekolah. Jika diterima, ikuti petunjuk daftar ulang dan tahapan berikutnya.',
    },
];

export default function SpmbContent({
    halaman,
    gelombang_aktif: gelombangAktif = null,
    semua_gelombang: semuaGelombang = [],
    preview = false,
    isMobilePreview = false,
    previewBrosurUrl = '',
    previewBrosurName = '',
    onDaftarClick = null,
}) {
    const [heroImgFailed, setHeroImgFailed] = useState(false);

    useEffect(() => {
        setHeroImgFailed(false);
    }, [halaman?.gambar_hero_spmb]);

    // Ambil daftar rincian biaya dari CMS (mendukung daftar_rincian_biaya maupun tabel_rincian_biaya)
    const listBiaya = useMemo(() => {
        const data = halaman?.daftar_rincian_biaya || halaman?.tabel_rincian_biaya;
        if (data && Array.isArray(data) && data.length > 0) {
            return data;
        }
        return DEFAULT_BIAYA;
    }, [halaman]);

    // Ambil daftar alur pendaftaran dari CMS (mendukung daftar_alur_pendaftaran maupun tabel_alur_pendaftaran)
    const listAlur = useMemo(() => {
        const data = halaman?.daftar_alur_pendaftaran || halaman?.tabel_alur_pendaftaran;
        if (data && Array.isArray(data) && data.length > 0) {
            return data;
        }
        return DEFAULT_ALUR;
    }, [halaman]);

    const heroImage =
        halaman?.gambar_hero_spmb ||
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1600&auto=format&fit=crop';

    const parseDateOnly = (dateValue) => {
        if (!dateValue) return null;
        const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (match) {
            return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        }
        const parsed = new Date(dateValue);
        if (Number.isNaN(parsed.getTime())) return null;
        parsed.setHours(0, 0, 0, 0);
        return parsed;
    };

    const formatTanggalGelombang = (dateValue) => {
        if (!dateValue) return '-';
        const date = parseDateOnly(dateValue);
        if (!date) return String(dateValue);
        return new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }).format(date);
    };

    const getSisaHariInfo = (tanggalTutup) => {
        const end = parseDateOnly(tanggalTutup);
        if (!end) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const diffDays = Math.round((end - today) / (1000 * 60 * 60 * 24));
        if (diffDays > 0) {
            return {
                text: `Akan ditutup dalam ${diffDays} hari lagi`,
                type: diffDays <= 7 ? 'urgent' : 'active',
            };
        }
        if (diffDays === 0) {
            return {
                text: 'Akan ditutup hari ini',
                type: 'urgent',
            };
        }
        return null;
    };

    const initialWaveIndex = useMemo(() => {
        if (!semuaGelombang || semuaGelombang.length === 0) return 0;
        const idx = semuaGelombang.findIndex((g) =>
            gelombangAktif ? g.id === gelombangAktif.id : Boolean(g.status_gelombang_buka)
        );
        return idx >= 0 ? idx : 0;
    }, [semuaGelombang, gelombangAktif]);

    const [currentWaveIndex, setCurrentWaveIndex] = useState(initialWaveIndex);

    useEffect(() => {
        setCurrentWaveIndex(initialWaveIndex);
    }, [initialWaveIndex]);

    const getWaveStatusMeta = (item) => {
        if (!item) return { key: 'closed', badge: 'Ditutup', note: '' };
        if (Boolean(item.status_gelombang_buka)) {
            return {
                key: 'open',
                badge: 'Gelombang Sedang Dibuka',
                countdown: getSisaHariInfo(item.tanggal_tutup),
            };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const start = parseDateOnly(item.tanggal_buka);
        const end = parseDateOnly(item.tanggal_tutup);

        if (end && end < today) {
            return {
                key: 'past',
                badge: 'Sudah Terlewat',
                note: 'Periode pendaftaran gelombang ini telah selesai.',
            };
        }
        if (start && start > today) {
            return {
                key: 'upcoming',
                badge: 'Akan Datang',
                note: 'Pendaftaran gelombang ini akan dibuka sesuai jadwal.',
            };
        }
        return {
            key: 'closed',
            badge: 'Ditutup',
            note: 'Pendaftaran gelombang ini sedang ditutup.',
        };
    };

    const [flipPhase, setFlipPhase] = useState('idle');
    const flipTimersRef = useRef([]);

    const clearFlipTimers = () => {
        flipTimersRef.current.forEach((id) => clearTimeout(id));
        flipTimersRef.current = [];
    };

    useEffect(() => {
        return () => clearFlipTimers();
    }, []);

    const triggerWaveFlip = (targetIndex, direction) => {
        if (targetIndex < 0 || targetIndex >= semuaGelombang.length) return;
        if (flipPhase !== 'idle') return;

        clearFlipTimers();
        setFlipPhase(direction === 'right' ? 'out-right' : 'out-left');

        const midTimer = setTimeout(() => {
            setCurrentWaveIndex(targetIndex);
            setFlipPhase(direction === 'right' ? 'in-right' : 'in-left');

            const endTimer = setTimeout(() => {
                setFlipPhase('idle');
            }, 220);
            flipTimersRef.current.push(endTimer);
        }, 170);

        flipTimersRef.current.push(midTimer);
    };

    const handlePrevWave = () => {
        if (currentWaveIndex <= 0) return;
        triggerWaveFlip(currentWaveIndex - 1, 'left');
    };

    const handleNextWave = () => {
        if (currentWaveIndex >= semuaGelombang.length - 1) return;
        triggerWaveFlip(currentWaveIndex + 1, 'right');
    };

    const getFlipAnimationStyle = () => {
        switch (flipPhase) {
            case 'out-right':
                return { animation: 'waveFlipOutRight 170ms ease-in forwards' };
            case 'in-right':
                return { animation: 'waveFlipInRight 220ms ease-out forwards' };
            case 'out-left':
                return { animation: 'waveFlipOutLeft 170ms ease-in forwards' };
            case 'in-left':
                return { animation: 'waveFlipInLeft 220ms ease-out forwards' };
            default:
                return {};
        }
    };

    const displayedWave = semuaGelombang[currentWaveIndex] || null;
    const displayedMeta = getWaveStatusMeta(displayedWave);
    const isDisplayedWaveOpen = displayedWave ? displayedMeta.key === 'open' : false;

    // Animasi scroll-reveal bertahap untuk Seksi Alur Pendaftaran
    const [alurHeaderVisible, setAlurHeaderVisible] = useState(preview);
    const [visibleAlurSteps, setVisibleAlurSteps] = useState(() =>
        preview ? new Set(listAlur.map((_, i) => i)) : new Set()
    );
    const alurHeaderRef = useRef(null);
    const alurStepRefs = useRef([]);

    useEffect(() => {
        if (preview) {
            setAlurHeaderVisible(true);
            setVisibleAlurSteps(new Set(listAlur.map((_, i) => i)));
            return undefined;
        }

        if (typeof IntersectionObserver === 'undefined') {
            setAlurHeaderVisible(true);
            setVisibleAlurSteps(new Set(listAlur.map((_, i) => i)));
            return undefined;
        }

        const headerObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    setAlurHeaderVisible(entry.isIntersecting);
                });
            },
            { threshold: 0.15, rootMargin: '-20px 0px -30px 0px' }
        );

        if (alurHeaderRef.current) {
            headerObserver.observe(alurHeaderRef.current);
        }

        const stepObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const idx = Number(entry.target.getAttribute('data-step-idx'));
                    if (Number.isNaN(idx)) return;

                    setVisibleAlurSteps((prev) => {
                        const currentlyVisible = prev.has(idx);
                        if (entry.isIntersecting && !currentlyVisible) {
                            const next = new Set(prev);
                            next.add(idx);
                            return next;
                        }
                        if (!entry.isIntersecting && currentlyVisible) {
                            const next = new Set(prev);
                            next.delete(idx);
                            return next;
                        }
                        return prev;
                    });
                });
            },
            { threshold: 0.15, rootMargin: '-20px 0px -55px 0px' }
        );

        alurStepRefs.current.forEach((el) => {
            if (el) stepObserver.observe(el);
        });

        return () => {
            headerObserver.disconnect();
            stepObserver.disconnect();
        };
    }, [listAlur.length, preview]);

    const alurLineScale = useMemo(() => {
        if (preview) return 1;
        if (visibleAlurSteps.size === 0 || listAlur.length === 0) return 0;
        const maxIdx = Math.max(...Array.from(visibleAlurSteps));
        return Math.min(1, (maxIdx + 1) / listAlur.length);
    }, [visibleAlurSteps, listAlur.length, preview]);

    const hasBrosurFile = preview
        ? Boolean(previewBrosurUrl || halaman?.file_brosur_pdf)
        : Boolean(halaman?.file_brosur_pdf);
    const brosurHref = preview
        ? previewBrosurUrl || halaman?.file_brosur_pdf || '/spmb/unduh-brosur'
        : '/spmb/unduh-brosur';
    const brosurDownloadName = preview
        ? previewBrosurName ||
          (halaman?.file_brosur_pdf ? halaman.file_brosur_pdf.split('/').pop() : undefined)
        : halaman?.file_brosur_pdf
          ? halaman.file_brosur_pdf.split('/').pop()
          : undefined;

    return (
        <>
            <style>{`
                @keyframes waveFlipOutRight {
                    0% { transform: perspective(1200px) rotateY(0deg) scale(1); opacity: 1; }
                    100% { transform: perspective(1200px) rotateY(88deg) scale(0.96); opacity: 0.45; }
                }
                @keyframes waveFlipInRight {
                    0% { transform: perspective(1200px) rotateY(-88deg) scale(0.96); opacity: 0.45; }
                    100% { transform: perspective(1200px) rotateY(0deg) scale(1); opacity: 1; }
                }
                @keyframes waveFlipOutLeft {
                    0% { transform: perspective(1200px) rotateY(0deg) scale(1); opacity: 1; }
                    100% { transform: perspective(1200px) rotateY(-88deg) scale(0.96); opacity: 0.45; }
                }
                @keyframes waveFlipInLeft {
                    0% { transform: perspective(1200px) rotateY(88deg) scale(0.96); opacity: 0.45; }
                    100% { transform: perspective(1200px) rotateY(0deg) scale(1); opacity: 1; }
                }
            `}</style>

            {/* 1. SEKSI HERO FULL SCREEN */}
            <section
                className={`relative ${
                    isMobilePreview ? 'min-h-[560px]' : 'min-h-screen'
                } flex items-center justify-center overflow-hidden bg-slate-950 text-white`}
            >
                {!heroImgFailed ? (
                    <ParallaxBox speed={0.14} className="absolute inset-0 pointer-events-none">
                        <img
                            src={heroImage}
                            alt="PPDB SMK PGRI Gumelar"
                            className="w-full h-full object-cover object-center pointer-events-none"
                            onError={() => setHeroImgFailed(true)}
                        />
                    </ParallaxBox>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950" />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/60 to-slate-950/80 pointer-events-none" />

                <div
                    className={`relative z-10 max-w-4xl mx-auto px-4 ${
                        isMobilePreview ? '' : 'sm:px-6 lg:px-8'
                    } pt-32 pb-24 text-center space-y-6`}
                >
                    <h1
                        className={`font-heading text-3xl ${
                            isMobilePreview ? '' : 'sm:text-5xl lg:text-[54px]'
                        } font-extrabold tracking-tight leading-[1.22] text-white drop-shadow-xs`}
                    >
                        <SplitTextReveal immediate baseDelay={80} stagger={45} duration={850}>
                            {renderHighlightedTitle(
                                halaman?.judul_hero_spmb,
                                'Wujudkan {Masa} {Depanmu} Bersama SMK PGRI Gumelar',
                                ['Masa Depanmu', 'Masa Depan'],
                                'text-[#4F6DF5]'
                            )}
                        </SplitTextReveal>
                    </h1>

                    <ScrollReveal immediate variant="blur-up" delay={200} duration={750}>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-white/95 max-w-2xl mx-auto leading-relaxed whitespace-pre-line font-normal`}
                        >
                            {halaman?.subjudul_hero_spmb ||
                                'Saatnya mengembangkan potensi, mengasah keterampilan, dan mempersiapkan diri menghadapi dunia kerja. Bergabunglah bersama SMK PGRI Gumelar dan mulai perjalananmu menuju masa depan yang lebih baik.'}
                        </p>
                    </ScrollReveal>

                    <ScrollReveal immediate variant="fade-up" delay={320} duration={700}>
                        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                            {preview ? (
                                <>
                                    <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-body text-sm font-semibold bg-blue-600 text-white shadow-lg shadow-blue-600/30">
                                        <span>Daftar Sekarang</span>
                                        <span className="w-4 h-4 rounded-full bg-white/25 flex items-center justify-center">
                                            <IconArrowRight size={11} />
                                        </span>
                                    </span>
                                    <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-body text-sm font-medium bg-slate-900/60 text-white border border-white/25 backdrop-blur-xs">
                                        <IconSearch size={15} className="text-blue-400" />
                                        <span>Status Pendaftaran</span>
                                    </span>
                                </>
                            ) : (
                                <>
                                    <MagneticWrap>
                                        <Link
                                            href="/spmb/daftar"
                                            onClick={onDaftarClick}
                                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-body text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                                        >
                                            <span>Daftar Sekarang</span>
                                            <span className="w-4 h-4 rounded-full bg-white/25 flex items-center justify-center">
                                                <IconArrowRight size={11} />
                                            </span>
                                        </Link>
                                    </MagneticWrap>

                                    <Link
                                        href="/spmb/cek-status"
                                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-body text-sm font-medium bg-slate-900/60 hover:bg-slate-900/80 text-white border border-white/25 backdrop-blur-xs transition-all duration-200"
                                    >
                                        <IconSearch size={15} className="text-blue-400" />
                                        <span>Status Pendaftaran</span>
                                    </Link>
                                </>
                            )}
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* 2. SEKSI BIAYA PENDIDIKAN */}
            <section
                id="biaya"
                className={`${isMobilePreview ? 'pt-14 pb-12' : 'pt-20 sm:pt-24 pb-16 sm:pb-20'} bg-white text-center`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <div className="space-y-4 max-w-2xl mx-auto">
                        <h2
                            className={`font-heading text-3xl ${
                                isMobilePreview ? '' : 'sm:text-4xl lg:text-[40px]'
                            } font-bold text-[#252525] leading-tight tracking-tight`}
                        >
                            <SplitTextReveal baseDelay={40} stagger={42} duration={750}>
                                {renderHighlightedTitle(
                                    halaman?.judul_biaya,
                                    'Informasi {Biaya} Pendidikan yang {Transparan}',
                                    ['Biaya', 'Transparan'],
                                    'text-[#4F6BED]'
                                )}
                            </SplitTextReveal>
                        </h2>
                        <ScrollReveal variant="blur-up" delay={120}>
                            <p
                                className={`font-body text-sm ${
                                    isMobilePreview ? '' : 'sm:text-base'
                                } text-[rgba(37,37,37,0.7)] leading-relaxed`}
                            >
                                {halaman?.subjudul_biaya ||
                                    'Berikut adalah rincian biaya yang perlu disiapkan untuk mengikuti pendidikan di SMK PGRI Gumelar. Informasi ini membantu kamu dan orang tua dalam mempersiapkan kebutuhan pendidikan dengan lebih baik.'}
                            </p>
                        </ScrollReveal>
                    </div>

                    {/* Kartu Tabel Biaya */}
                    <ScrollReveal variant="fade-up" delay={140} duration={800}>
                        <SpotlightCard className="mt-12 rounded-3xl">
                            <div
                                className={`bg-white rounded-3xl border border-slate-200/80 shadow-xs ${
                                    isMobilePreview ? 'p-4' : 'p-6 sm:p-10'
                                } text-left`}
                            >
                        <div className="overflow-x-auto rounded-xl">
                            <table className={`w-full text-xs ${isMobilePreview ? '' : 'sm:text-sm'}`}>
                                <thead>
                                    <tr className="bg-[#EEF2FF] text-blue-600 font-bold">
                                        <th className="w-14 px-4 py-3.5 text-center rounded-l-xl">No</th>
                                        <th className="px-4 py-3.5 text-left">Komponen Biaya</th>
                                        <th className="px-4 py-3.5 text-left">Keterangan</th>
                                        <th
                                            className={`${
                                                isMobilePreview ? 'w-28' : 'w-36 sm:w-44'
                                            } px-4 py-3.5 text-left rounded-r-xl`}
                                        >
                                            Nominal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {listBiaya.map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                                            <td className="px-4 py-4 text-center text-slate-600 font-medium">
                                                {idx + 1}
                                            </td>
                                            <td className="px-4 py-4 font-normal text-slate-800">
                                                {item.komponen_biaya}
                                            </td>
                                            <td className="px-4 py-4 text-slate-600 font-normal">
                                                {item.keterangan || '-'}
                                            </td>
                                            <td className="px-4 py-4 font-bold text-slate-900">
                                                {item.nominal_biaya}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Kotak Informasi Peringatan Kebijakan */}
                        <ScrollReveal variant="fade-up" delay={180}>
                            <div
                                className={`mt-6 rounded-2xl bg-[#EEF2FF] ${
                                    isMobilePreview ? 'p-4' : 'p-4 sm:p-5'
                                } flex items-center gap-4 text-left`}
                            >
                                <span className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                                    i
                                </span>
                                <div>
                                    <p className={`text-xs ${isMobilePreview ? '' : 'sm:text-sm'} font-bold text-blue-600`}>
                                        Nominal biaya dapat berubah sesuai dengan kebijakan sekolah.
                                    </p>
                                    <p
                                        className={`text-[11px] ${
                                            isMobilePreview ? '' : 'sm:text-xs'
                                        } text-slate-600 mt-0.5 leading-relaxed`}
                                    >
                                        Untuk informasi terbaru dan lebih detail, silakan unduh brosur PPDB atau hubungi panitia PPDB.
                                    </p>
                                </div>
                            </div>
                        </ScrollReveal>
                            </div>
                        </SpotlightCard>
                    </ScrollReveal>
                </div>
            </section>

            {/* 3. SEKSI ALUR PENDAFTARAN */}
            <section
                className={`${
                    isMobilePreview ? 'pt-6 pb-12' : 'pt-8 sm:pt-12 pb-16 sm:pb-20'
                } bg-white text-center overflow-x-clip`}
            >
                <div className={`max-w-6xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-8'}`}>
                    <div
                        ref={alurHeaderRef}
                        className={`space-y-4 max-w-2xl mx-auto transition-all duration-700 ease-out ${
                            alurHeaderVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                        }`}
                    >
                        <h2
                            className={`font-heading text-3xl ${
                                isMobilePreview ? '' : 'sm:text-4xl lg:text-[40px]'
                            } font-bold text-[#252525] leading-tight tracking-tight`}
                        >
                            {renderHighlightedTitle(
                                halaman?.judul_alur_pendaftaran,
                                'Langkah {Mudah} {Mendaftar} di SMK PGRI Gumelar',
                                ['Mudah Mendaftar', 'Langkah'],
                                'text-[#4F6BED]'
                            )}
                        </h2>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-[rgba(37,37,37,0.7)] leading-relaxed`}
                        >
                            {halaman?.subjudul_alur_pendaftaran ||
                                'Ikuti tahapan berikut untuk menyelesaikan proses pendaftaran secara online. Pastikan kamu menyiapkan dokumen yang diperlukan agar proses pendaftaran berjalan lancar.'}
                        </p>
                    </div>

                    {/* Timeline Container */}
                    <div className={`${isMobilePreview ? 'mt-12' : 'mt-16 sm:mt-20'} w-full relative`}>
                        {!isMobilePreview && (
                            <div
                                style={{ transform: `translateX(-50%) scaleY(${alurLineScale})` }}
                                className="hidden sm:block absolute top-4 bottom-4 left-1/2 w-0.5 bg-blue-300 origin-top transition-transform duration-700 ease-out"
                            />
                        )}
                        <div
                            style={{ transform: `scaleY(${alurLineScale})` }}
                            className={`${
                                isMobilePreview ? 'block' : 'sm:hidden'
                            } absolute top-4 bottom-4 left-4 w-0.5 bg-blue-300 origin-top transition-transform duration-700 ease-out`}
                        />

                        <div className={`space-y-10 ${isMobilePreview ? '' : 'sm:space-y-14'} relative`}>
                            {listAlur.map((item, idx) => {
                                const stepNum = String(item.langkah || idx + 1).padStart(2, '0');
                                const isRight = idx % 2 === 0;
                                const isVisible = preview ? true : visibleAlurSteps.has(idx);
                                const staggerMs = (idx % 2) * 90;

                                return (
                                    <div
                                        key={idx}
                                        ref={(el) => {
                                            alurStepRefs.current[idx] = el;
                                        }}
                                        data-step-idx={idx}
                                        className="relative"
                                    >
                                        {/* Tampilan Ponsel */}
                                        <div
                                            className={`flex ${
                                                isMobilePreview ? '' : 'sm:hidden'
                                            } items-start pl-11 text-left relative`}
                                        >
                                            <div
                                                style={{ transitionDelay: `${staggerMs}ms` }}
                                                className={`absolute left-4 top-4 w-4 h-0.5 bg-blue-300 origin-left transition-transform duration-500 ease-out ${
                                                    isVisible ? 'scale-x-100' : 'scale-x-0'
                                                }`}
                                            />
                                            <div
                                                style={{ transitionDelay: `${staggerMs + 80}ms` }}
                                                className={`absolute left-2 top-1.5 w-7 h-7 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 shadow-xs z-10 transition-all duration-500 ease-out ${
                                                    isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                                                }`}
                                            >
                                                {stepNum}
                                            </div>
                                            <div
                                                style={{ transitionDelay: `${staggerMs + 140}ms` }}
                                                className={`pl-3 transition-all duration-700 ease-out ${
                                                    isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5'
                                                }`}
                                            >
                                                <h4 className="font-heading text-sm font-bold text-[#252525]">
                                                    {item.judul}
                                                </h4>
                                                <p className="font-body text-xs text-[rgba(37,37,37,0.7)] leading-relaxed mt-1">
                                                    {item.deskripsi}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Tampilan Desktop */}
                                        {!isMobilePreview && (
                                            <div className="hidden sm:flex items-center justify-between">
                                                {/* Sisi Kiri */}
                                                <div className="w-1/2 flex items-center justify-end pr-0">
                                                    {!isRight ? (
                                                        <>
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs + 150}ms` }}
                                                                className={`flex-1 text-right pr-5 transition-all duration-700 ease-out ${
                                                                    isVisible
                                                                        ? 'opacity-100 translate-x-0'
                                                                        : 'opacity-0 -translate-x-8'
                                                                }`}
                                                            >
                                                                <h4 className="font-heading text-base sm:text-lg font-bold text-[#252525]">
                                                                    {item.judul}
                                                                </h4>
                                                                <p className="font-body text-xs sm:text-sm text-[rgba(37,37,37,0.7)] leading-relaxed mt-1.5 max-w-md ml-auto">
                                                                    {item.deskripsi}
                                                                </p>
                                                            </div>
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs + 90}ms` }}
                                                                className={`w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs z-10 transition-all duration-500 ease-out ${
                                                                    isVisible
                                                                        ? 'opacity-100 scale-100'
                                                                        : 'opacity-0 scale-50'
                                                                }`}
                                                            >
                                                                {stepNum}
                                                            </div>
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs}ms` }}
                                                                className={`w-10 md:w-16 lg:w-24 h-0.5 bg-blue-300 shrink-0 origin-right transition-transform duration-500 ease-out ${
                                                                    isVisible ? 'scale-x-100' : 'scale-x-0'
                                                                }`}
                                                            />
                                                        </>
                                                    ) : (
                                                        <div className="w-full" />
                                                    )}
                                                </div>

                                                {/* Sisi Kanan */}
                                                <div className="w-1/2 flex items-center justify-start pl-0">
                                                    {isRight ? (
                                                        <>
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs}ms` }}
                                                                className={`w-10 md:w-16 lg:w-24 h-0.5 bg-blue-300 shrink-0 origin-left transition-transform duration-500 ease-out ${
                                                                    isVisible ? 'scale-x-100' : 'scale-x-0'
                                                                }`}
                                                            />
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs + 90}ms` }}
                                                                className={`w-9 h-9 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs z-10 transition-all duration-500 ease-out ${
                                                                    isVisible
                                                                        ? 'opacity-100 scale-100'
                                                                        : 'opacity-0 scale-50'
                                                                }`}
                                                            >
                                                                {stepNum}
                                                            </div>
                                                            <div
                                                                style={{ transitionDelay: `${staggerMs + 150}ms` }}
                                                                className={`flex-1 text-left pl-5 transition-all duration-700 ease-out ${
                                                                    isVisible
                                                                        ? 'opacity-100 translate-x-0'
                                                                        : 'opacity-0 translate-x-8'
                                                                }`}
                                                            >
                                                                <h4 className="font-heading text-base sm:text-lg font-bold text-[#252525]">
                                                                    {item.judul}
                                                                </h4>
                                                                <p className="font-body text-xs sm:text-sm text-[rgba(37,37,37,0.7)] leading-relaxed mt-1.5 max-w-md">
                                                                    {item.deskripsi}
                                                                </p>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="w-full" />
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. SEKSI KARTU GELOMBANG PENDAFTARAN */}
            <section className={`${isMobilePreview ? 'pt-4 pb-14' : 'pt-4 sm:pt-6 pb-20 sm:pb-24'} bg-white`}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <div
                        className={`relative overflow-hidden rounded-[28px] ${
                            isMobilePreview ? 'p-6' : 'p-6 sm:p-10 lg:p-12'
                        } transition-all duration-500 ${
                            displayedWave && !isDisplayedWaveOpen
                                ? 'bg-gradient-to-br from-[#4F6DF5] via-[#4563EB] to-[#3B5BDB] border border-white/15 shadow-xl shadow-[#4F6DF5]/20'
                                : 'bg-[#F8FAFC] border border-slate-200/80'
                        }`}
                    >
                        {/* Elemen Latar Belakang Minimalis & Elegan */}
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div
                                style={{
                                    backgroundImage:
                                        displayedWave && !isDisplayedWaveOpen
                                            ? 'radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)'
                                            : 'radial-gradient(rgba(79, 109, 245, 0.14) 1px, transparent 1px)',
                                    backgroundSize: '22px 22px',
                                }}
                                className="absolute inset-0 [mask-image:radial-gradient(ellipse_75%_85%_at_25%_50%,black_20%,transparent_100%)]"
                            />

                            <div
                                className={`absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl transition-colors duration-500 ${
                                    displayedWave && !isDisplayedWaveOpen ? 'bg-white/12' : 'bg-[#4F6DF5]/[0.07]'
                                }`}
                            />
                        </div>

                        <div
                            className={`relative z-10 grid grid-cols-1 ${
                                isMobilePreview ? 'gap-6' : 'lg:grid-cols-12 gap-8 lg:gap-10'
                            } items-center`}
                        >
                            {/* Sisi Kiri: Header, Deskripsi & Tombol Unduh Brosur */}
                            <div className={`${isMobilePreview ? '' : 'lg:col-span-6'} space-y-5 text-left`}>
                                <h2
                                    className={`font-heading text-3xl ${
                                        isMobilePreview ? '' : 'sm:text-4xl lg:text-[40px]'
                                    } font-bold tracking-tight leading-tight transition-colors duration-300 ${
                                        displayedWave && !isDisplayedWaveOpen ? 'text-white' : 'text-[#252525]'
                                    }`}
                                >
                                    {renderKeywordTitle(
                                        halaman?.judul_banner_bawah_spmb,
                                        'Masa Depan Cerah Dimulai dari Sini!',
                                        ['Cerah', 'Masa Depan'],
                                        displayedWave && !isDisplayedWaveOpen ? 'text-blue-200' : 'text-[#4F6DF5]'
                                    )}
                                </h2>

                                <p
                                    className={`font-body text-sm ${
                                        isMobilePreview ? '' : 'sm:text-base'
                                    } leading-relaxed max-w-lg whitespace-pre-line font-normal transition-colors duration-300 ${
                                        displayedWave && !isDisplayedWaveOpen
                                            ? 'text-blue-100'
                                            : 'text-[rgba(37,37,37,0.7)]'
                                    }`}
                                >
                                    {halaman?.subjudul_banner_bawah_spmb ||
                                        'Bergabunglah dengan SMK PGRI Gumelar, kembangkan keterampilanmu, dan persiapkan diri untuk meraih masa depan yang kamu impikan.'}
                                </p>

                                <div className="pt-2">
                                    {hasBrosurFile ? (
                                        <a
                                            href={brosurHref}
                                            download={brosurDownloadName}
                                            className={`inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full text-xs ${
                                                isMobilePreview ? '' : 'sm:text-sm'
                                            } font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all ${
                                                displayedWave && !isDisplayedWaveOpen
                                                    ? 'bg-white hover:bg-blue-50 text-[#4F6DF5] shadow-lg shadow-blue-950/20'
                                                    : 'bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white shadow-lg shadow-[#4F6DF5]/25'
                                            }`}
                                        >
                                            <span>Unduh Brosur</span>
                                            <span
                                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                                    displayedWave && !isDisplayedWaveOpen
                                                        ? 'bg-[#EEF2FF] text-[#4F6DF5]'
                                                        : 'bg-white text-[#4F6DF5]'
                                                }`}
                                            >
                                                <IconDownload size={15} stroke={2.2} />
                                            </span>
                                        </a>
                                    ) : (
                                        <a
                                            href="#biaya"
                                            className={`inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 rounded-full text-xs ${
                                                isMobilePreview ? '' : 'sm:text-sm'
                                            } font-semibold hover:-translate-y-0.5 active:translate-y-0 transition-all ${
                                                displayedWave && !isDisplayedWaveOpen
                                                    ? 'bg-white hover:bg-blue-50 text-[#4F6DF5] shadow-lg shadow-blue-950/20'
                                                    : 'bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white shadow-lg shadow-[#4F6DF5]/25'
                                            }`}
                                        >
                                            <span>Unduh Brosur</span>
                                            <span
                                                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                                    displayedWave && !isDisplayedWaveOpen
                                                        ? 'bg-[#EEF2FF] text-[#4F6DF5]'
                                                        : 'bg-white text-[#4F6DF5]'
                                                }`}
                                            >
                                                <IconDownload size={15} stroke={2.2} />
                                            </span>
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Sisi Kanan: Cart Gelombang */}
                            <div className={isMobilePreview ? '' : 'lg:col-span-6'}>
                                {displayedWave ? (
                                    <div
                                        style={getFlipAnimationStyle()}
                                        className={`relative rounded-3xl ${
                                            isMobilePreview ? 'p-6' : 'p-6 sm:p-8 lg:p-10'
                                        } overflow-hidden text-left transition-all duration-500 ${
                                            isDisplayedWaveOpen
                                                ? 'bg-gradient-to-br from-[#4F6DF5] via-[#4563EB] to-[#3B5BDB] text-white shadow-xl shadow-[#4F6DF5]/25'
                                                : 'bg-slate-200 text-slate-800 border border-slate-300/90 shadow-lg'
                                        }`}
                                    >
                                        <div
                                            className={`absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none ${
                                                isDisplayedWaveOpen ? 'bg-white/10' : 'bg-slate-300/40'
                                            }`}
                                        />
                                        <div
                                            className={`absolute -bottom-16 -left-10 w-36 h-36 rounded-full pointer-events-none ${
                                                isDisplayedWaveOpen ? 'bg-white/10' : 'bg-slate-300/40'
                                            }`}
                                        />

                                        <div className="relative z-10 space-y-5">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div
                                                    className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                                                        isDisplayedWaveOpen
                                                            ? 'bg-white/15 border-white/25 text-white'
                                                            : 'bg-white/80 border-slate-300 text-slate-600'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${
                                                            isDisplayedWaveOpen
                                                                ? 'bg-emerald-300 animate-pulse'
                                                                : 'bg-slate-400'
                                                        }`}
                                                    />
                                                    <span>{displayedMeta.badge}</span>
                                                </div>

                                                {semuaGelombang.length > 1 && (
                                                    <div className="flex items-center gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={handlePrevWave}
                                                            disabled={currentWaveIndex === 0}
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                                                                isDisplayedWaveOpen
                                                                    ? 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
                                                                    : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                                                            }`}
                                                            aria-label="Gelombang Sebelumnya"
                                                            title="Gelombang Sebelumnya"
                                                        >
                                                            <IconChevronLeft size={16} stroke={2.4} />
                                                        </button>

                                                        <span
                                                            className={`text-[11px] font-semibold px-1.5 tabular-nums ${
                                                                isDisplayedWaveOpen ? 'text-blue-100' : 'text-slate-600'
                                                            }`}
                                                        >
                                                            {currentWaveIndex + 1}/{semuaGelombang.length}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={handleNextWave}
                                                            disabled={currentWaveIndex === semuaGelombang.length - 1}
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                                                                isDisplayedWaveOpen
                                                                    ? 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
                                                                    : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-xs'
                                                            }`}
                                                            aria-label="Gelombang Berikutnya"
                                                            title="Gelombang Berikutnya"
                                                        >
                                                            <IconChevronRight size={16} stroke={2.4} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-1">
                                                <h3
                                                    className={`font-heading text-2xl ${
                                                        isMobilePreview ? '' : 'sm:text-3xl'
                                                    } font-bold leading-tight transition-colors ${
                                                        isDisplayedWaveOpen ? 'text-white' : 'text-slate-900'
                                                    }`}
                                                >
                                                    {displayedWave.nama_gelombang}
                                                </h3>
                                                <p
                                                    className={`font-body text-xs ${
                                                        isMobilePreview ? '' : 'sm:text-sm'
                                                    } font-medium transition-colors ${
                                                        isDisplayedWaveOpen ? 'text-blue-100' : 'text-slate-600'
                                                    }`}
                                                >
                                                    Tahun Ajaran {displayedWave.tahun_ajaran || '-'}
                                                </p>
                                            </div>

                                            <div
                                                className={`rounded-2xl p-4 space-y-1.5 border transition-colors ${
                                                    isDisplayedWaveOpen
                                                        ? 'bg-white/12 border-white/20 backdrop-blur-xs'
                                                        : 'bg-white/75 border-slate-300/80'
                                                }`}
                                            >
                                                <span
                                                    className={`text-[11px] uppercase tracking-wider font-semibold block ${
                                                        isDisplayedWaveOpen ? 'text-blue-100' : 'text-slate-500'
                                                    }`}
                                                >
                                                    Periode Pendaftaran
                                                </span>
                                                <div
                                                    className={`flex items-center gap-2 text-xs ${
                                                        isMobilePreview ? '' : 'sm:text-sm'
                                                    } font-semibold ${
                                                        isDisplayedWaveOpen ? 'text-white' : 'text-slate-800'
                                                    }`}
                                                >
                                                    <IconCalendar
                                                        size={16}
                                                        className={
                                                            isDisplayedWaveOpen
                                                                ? 'text-blue-200 shrink-0'
                                                                : 'text-slate-500 shrink-0'
                                                        }
                                                    />
                                                    <span>
                                                        {formatTanggalGelombang(displayedWave.tanggal_buka)} &ndash;{' '}
                                                        {formatTanggalGelombang(displayedWave.tanggal_tutup)}
                                                    </span>
                                                </div>
                                            </div>

                                            {displayedMeta.countdown ? (
                                                <div className="pt-1">
                                                    <span
                                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs ${
                                                            isMobilePreview ? '' : 'sm:text-sm'
                                                        } font-bold shadow-sm ${
                                                            displayedMeta.countdown.type === 'urgent'
                                                                ? 'bg-amber-300 text-amber-950'
                                                                : 'bg-white text-[#4F6DF5]'
                                                        }`}
                                                    >
                                                        <IconClock size={16} className="shrink-0" />
                                                        <span>{displayedMeta.countdown.text}</span>
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="pt-1">
                                                    <span
                                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs ${
                                                            isMobilePreview ? '' : 'sm:text-sm'
                                                        } font-semibold bg-white text-slate-700 border border-slate-300/80 shadow-xs`}
                                                    >
                                                        <IconClock size={15} className="text-slate-500 shrink-0" />
                                                        <span>{displayedMeta.note}</span>
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className={`relative rounded-3xl bg-gradient-to-br from-[#4F6DF5] via-[#4563EB] to-[#3B5BDB] ${
                                            isMobilePreview ? 'p-6' : 'p-6 sm:p-8 lg:p-10'
                                        } text-white shadow-xl shadow-[#4F6DF5]/25 overflow-hidden text-left`}
                                    >
                                        <div className="space-y-3 py-4">
                                            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold text-white">
                                                <IconClock size={14} />
                                                <span>Jadwal Gelombang Pendaftaran</span>
                                            </div>
                                            <h3
                                                className={`font-heading text-2xl ${
                                                    isMobilePreview ? '' : 'sm:text-3xl'
                                                } font-bold text-white leading-tight`}
                                            >
                                                Pendaftaran Belum Dibuka
                                            </h3>
                                            <p
                                                className={`font-body text-xs ${
                                                    isMobilePreview ? '' : 'sm:text-sm'
                                                } text-blue-100 leading-relaxed`}
                                            >
                                                Saat ini belum ada gelombang pendaftaran yang sedang aktif. Silakan unduh brosur untuk melihat informasi umum SPMB.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
