import React, { useEffect, useRef, useState } from 'react';
import {
    IconBuilding,
    IconBuildingBank,
    IconSchool,
    IconSitemap,
    IconUsers,
} from '@tabler/icons-react';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, {
    SplitTextReveal,
    SpotlightCard,
} from '@/Components/Public/ScrollReveal';

/**
 * Sorot kata dari tag {kata} CMS atau fallback kata kunci dengan warna #4F6DF5.
 */
function renderHighlightedTitle(title, keywords = []) {
    if (!title) return '';
    if (/\{([^{}]+)\}/.test(title)) {
        return renderHeroTitle(title, keywords, 'text-[#4F6DF5]');
    }
    if (keywords.length === 0) {
        return title;
    }
    const parts = title.split(new RegExp(`(${keywords.join('|')})`, 'g'));

    return parts.map((part, idx) =>
        keywords.includes(part) ? (
            <span key={idx} className="text-[#4F6DF5]">
                {part}
            </span>
        ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
        )
    );
}

/**
 * Item statistik ringkas dengan ikon bulat lembut dan angka Libre Baskerville.
 */
function StatItem({ stat, isMobilePreview = false }) {
    const Icon = stat.icon;
    return (
        <div className="flex flex-col items-center text-center">
            <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center mb-2.5">
                <Icon size={20} stroke={1.8} />
            </div>
            <div
                className={`font-number text-2xl ${
                    isMobilePreview ? '' : 'sm:text-[28px]'
                } font-bold text-[#1f1f1f] leading-tight`}
            >
                {stat.value}
            </div>
            <div className="font-body text-xs text-[#525252] mt-1 leading-snug">
                {stat.lines.map((line, lineIdx) => (
                    <span key={lineIdx} className="block">
                        {line}
                    </span>
                ))}
            </div>
        </div>
    );
}

export default function TentangContent({
    tentang,
    header = null,
    isMobilePreview = false,
}) {
    const [gedungImgFailed, setGedungImgFailed] = useState(false);
    const [legalitasImgFailed, setLegalitasImgFailed] = useState(false);
    const photoTargetRef = useRef(null);
    const [introPhase, setIntroPhase] = useState(isMobilePreview ? 'done' : 'fullscreen');
    const [targetRect, setTargetRect] = useState(null);
    const [introReady, setIntroReady] = useState(isMobilePreview);

    useEffect(() => {
        setGedungImgFailed(false);
    }, [tentang?.foto_gedung_sekolah]);

    useEffect(() => {
        setLegalitasImgFailed(false);
    }, [tentang?.foto_legalitas]);

    const data = tentang || {
        judul_halaman: 'Mengenal SMK PGRI Gumelar Lebih Dekat',
        sub_judul_halaman:
            'SMK PGRI Gumelar merupakan lembaga pendidikan kejuruan yang berfokus pada pengembangan pengetahuan, keterampilan, dan karakter siswa. Melalui pembelajaran teori dan praktik, sekolah menjadi tempat bagi siswa untuk mengembangkan potensi diri sebagai bekal menghadapi dunia kerja, berwirausaha, maupun melanjutkan pendidikan.',
        foto_gedung_sekolah: '/images/gedung-sekolah.jpg',
        teks_visi:
            'Terwujudnya SMK PGRI Gumelar sebagai lembaga pendidikan kejuruan yang unggul, berkarakter, terampil, dan berdaya saing di dunia kerja maupun wirausaha.',
        poin_misi: [
            'Menyelenggarakan pembelajaran teori dan praktik kejuruan yang relevan dengan kebutuhan dunia usaha dan dunia industri.',
            'Membentuk karakter peserta didik yang disiplin, berakhlak mulia, dan bertanggung jawab.',
            'Mengembangkan jiwa kewirausahaan serta kesiapan kerja lulusan melalui program Teaching Factory dan kerja sama industri.',
        ],
        jumlah_jurusan: 1,
        jumlah_siswa: 100,
        jumlah_guru_staf: 15,
        lama_tahun_beroperasi: 25,
        judul_legalitas: 'Identitas & Legalitas Resmi Sekolah',
        keterangan_legalitas:
            'Informasi legalitas dan status akreditasi resmi SMK PGRI Gumelar di bawah naungan YPLP DM PGRI Jawa Tengah Cabang Banyumas.',
        nama_sekolah: 'SMK PGRI Gumelar',
        npsn: '20302130',
        sk_izin_operasional: '421.5/1234/2001',
        jenjang_status: 'SMK / Swasta',
        yayasan_penyelenggara: 'YPLP DM PGRI JT Cabang Banyumas',
        akreditasi: 'B',
        foto_legalitas: null,
    };

    const judulTampil =
        header?.judul_halaman ||
        data.judul_halaman ||
        'Mengenal SMK PGRI Gumelar Lebih Dekat';

    const subjudulTampil =
        header?.sub_judul_halaman ||
        data.sub_judul_halaman ||
        'SMK PGRI Gumelar merupakan lembaga pendidikan kejuruan yang berfokus pada pengembangan pengetahuan, keterampilan, dan karakter siswa.';

    const stats = [
        {
            icon: IconSitemap,
            value: data.jumlah_jurusan ?? 1,
            lines: ['Program', 'Keahlian'],
        },
        {
            icon: IconUsers,
            value: data.jumlah_siswa ?? 100,
            lines: ['Siswa Aktif', 'Laki-laki & Perempuan'],
        },
        {
            icon: IconSchool,
            value: data.jumlah_guru_staf ?? 15,
            lines: ['Guru &', 'Tenaga Kependidikan'],
        },
        {
            icon: IconBuildingBank,
            value: data.lama_tahun_beroperasi ?? 25,
            lines: ['Tahun', 'Beroperasi'],
        },
    ];

    const poinMisi = Array.isArray(data.poin_misi)
        ? data.poin_misi.filter(Boolean)
        : [];

    const legalitasItems = [
        { label: 'Nama Sekolah', value: data.nama_sekolah },
        { label: 'NPSN', value: data.npsn },
        { label: 'SK Izin Operasional', value: data.sk_izin_operasional },
        { label: 'Jenjang & Status', value: data.jenjang_status },
        { label: 'Yayasan Penyelenggara', value: data.yayasan_penyelenggara },
        { label: 'Akreditasi', value: data.akreditasi },
    ].filter((item) => item.value);

    const hasGedungPhoto = Boolean(data.foto_gedung_sekolah && !gedungImgFailed);

    useEffect(() => {
        if (isMobilePreview) {
            setIntroPhase('done');
            setIntroReady(true);
            return undefined;
        }

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced || !hasGedungPhoto) {
            setIntroPhase('done');
            setIntroReady(true);
            return undefined;
        }

        const settleTimer = setTimeout(() => {
            const el = photoTargetRef.current;
            if (!el) {
                setIntroPhase('done');
                setIntroReady(true);
                return;
            }
            const rect = el.getBoundingClientRect();
            const vw = window.innerWidth || document.documentElement.clientWidth;
            const vh = window.innerHeight || document.documentElement.clientHeight;
            setTargetRect({
                top: Math.max(0, rect.top),
                right: Math.max(0, vw - rect.right),
                bottom: Math.max(0, vh - rect.bottom),
                left: Math.max(0, rect.left),
                centerShiftY: rect.top + rect.height / 2 - vh / 2,
            });
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIntroPhase('settling');
                    setTimeout(() => setIntroReady(true), 160);
                });
            });
        }, 480);

        const fadeTimer = setTimeout(() => {
            setIntroPhase('fading');
        }, 1580);

        const doneTimer = setTimeout(() => {
            setIntroPhase('done');
            setIntroReady(true);
        }, 1880);

        return () => {
            clearTimeout(settleTimer);
            clearTimeout(fadeTimer);
            clearTimeout(doneTimer);
        };
    }, [hasGedungPhoto, isMobilePreview]);

    const isSettlingOrFading = introPhase === 'settling' || introPhase === 'fading';

    return (
        <>
            {/* OVERLAY INTRO FULLSCREEN -> POSISI ASLI (100% GPU TRANSLATE3D + SCALE) */}
            {!isMobilePreview && hasGedungPhoto && introPhase !== 'done' && (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 z-[55] pointer-events-none overflow-hidden"
                    style={{
                        opacity: introPhase === 'fading' ? 0 : 1,
                        transition: 'opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                >
                    <img
                        src={data.foto_gedung_sekolah}
                        alt=""
                        className="fixed inset-0 w-full h-full object-cover will-change-transform"
                        style={
                            isSettlingOrFading && targetRect
                                ? {
                                      transform: `translate3d(0, ${targetRect.centerShiftY.toFixed(2)}px, 0) scale(1)`,
                                      transition:
                                          'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                                  }
                                : {
                                      transform: 'translate3d(0, 0, 0) scale(1.06)',
                                  }
                        }
                    />

                    {targetRect && (
                        <>
                            <div
                                className="fixed top-0 left-0 right-0 bg-white will-change-transform"
                                style={{
                                    height: `${targetRect.top}px`,
                                    transform: isSettlingOrFading
                                        ? 'translate3d(0, 0, 0)'
                                        : 'translate3d(0, -100%, 0)',
                                    transition:
                                        'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            />
                            <div
                                className="fixed bottom-0 left-0 right-0 bg-white will-change-transform"
                                style={{
                                    height: `${targetRect.bottom}px`,
                                    transform: isSettlingOrFading
                                        ? 'translate3d(0, 0, 0)'
                                        : 'translate3d(0, 100%, 0)',
                                    transition:
                                        'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            />
                            <div
                                className="fixed top-0 bottom-0 left-0 bg-white will-change-transform"
                                style={{
                                    width: `${targetRect.left}px`,
                                    transform: isSettlingOrFading
                                        ? 'translate3d(0, 0, 0)'
                                        : 'translate3d(-100%, 0, 0)',
                                    transition:
                                        'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            />
                            <div
                                className="fixed top-0 bottom-0 right-0 bg-white will-change-transform"
                                style={{
                                    width: `${targetRect.right}px`,
                                    transform: isSettlingOrFading
                                        ? 'translate3d(0, 0, 0)'
                                        : 'translate3d(100%, 0, 0)',
                                    transition:
                                        'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                            />
                        </>
                    )}
                </div>
            )}

            {/* SEKSI UTAMA: MENGENAL SMK PGRI GUMELAR */}
            <section className={`${isMobilePreview ? 'py-10' : 'py-12 lg:py-16'} bg-white`}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <div className={`relative ${introPhase !== 'done' ? 'z-[58]' : 'z-0'} text-center space-y-3`}>
                        <ScrollReveal variant="fade-up" hold={!introReady} delay={40} distance={14}>
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Tentang SMK PGRI Gumelar
                            </span>
                        </ScrollReveal>

                        <h1
                            className={`font-heading text-3xl ${
                                isMobilePreview ? '' : 'sm:text-4xl lg:text-[42px]'
                            } font-extrabold text-[#1f1f1f] tracking-tight leading-[1.2] max-w-2xl mx-auto`}
                        >
                            <SplitTextReveal hold={!introReady} baseDelay={80} stagger={42} duration={800}>
                                {renderHighlightedTitle(judulTampil, ['PGRI'])}
                            </SplitTextReveal>
                        </h1>
                    </div>

                    {/* Mobile Layout */}
                    <div className={`relative ${introPhase !== 'done' ? 'z-[58]' : 'z-0'} mt-5 space-y-6 ${isMobilePreview ? '' : 'md:hidden'}`}>
                        <ScrollReveal variant="blur-up" hold={!introReady} delay={180} distance={14}>
                            <p className="font-body text-sm text-[#525252] text-center leading-relaxed">
                                {subjudulTampil}
                            </p>
                        </ScrollReveal>
                        <div className="grid grid-cols-2 gap-3.5 pt-1">
                            {stats.map((stat, sIdx) => (
                                <ScrollReveal
                                    key={sIdx}
                                    variant="scale-up"
                                    hold={!introReady}
                                    delay={240 + sIdx * 70}
                                    className="rounded-2xl border border-stroke-card bg-[#F8FAFC]/70 p-4 flex justify-center"
                                >
                                    <StatItem stat={stat} isMobilePreview={isMobilePreview} />
                                </ScrollReveal>
                            ))}
                        </div>
                    </div>

                    {/* Tablet & Desktop Layout */}
                    {!isMobilePreview && (
                        <div className={`relative ${introPhase !== 'done' ? 'z-[58]' : 'z-0'} mt-5 hidden md:block`}>
                            <div className="flex items-start gap-4 sm:gap-6">
                                <ScrollReveal
                                    variant="fade-right"
                                    hold={!introReady}
                                    delay={260}
                                    className="shrink-0 w-24 sm:w-28 flex justify-center pt-1"
                                >
                                    <StatItem stat={stats[0]} />
                                </ScrollReveal>

                                <ScrollReveal
                                    variant="blur-up"
                                    hold={!introReady}
                                    delay={180}
                                    distance={14}
                                    className="flex-1 text-center"
                                >
                                    <p className="font-body text-sm sm:text-[15px] text-[#525252] leading-relaxed">
                                        {subjudulTampil}
                                    </p>
                                </ScrollReveal>

                                <ScrollReveal
                                    variant="fade-left"
                                    hold={!introReady}
                                    delay={340}
                                    className="shrink-0 w-24 sm:w-28 flex justify-center pt-1"
                                >
                                    <StatItem stat={stats[3]} />
                                </ScrollReveal>
                            </div>

                            <div className="mt-7 max-w-lg mx-auto flex items-start justify-between gap-8">
                                <ScrollReveal variant="fade-up" hold={!introReady} delay={400}>
                                    <StatItem stat={stats[1]} />
                                </ScrollReveal>
                                <ScrollReveal variant="fade-up" hold={!introReady} delay={470}>
                                    <StatItem stat={stats[2]} />
                                </ScrollReveal>
                            </div>
                        </div>
                    )}

                    {/* Foto Gedung Sekolah */}
                    <div className={`${isMobilePreview ? 'mt-8' : 'mt-10 md:mt-12'}`}>
                        <div
                            ref={photoTargetRef}
                            className={`relative rounded-2xl ${
                                isMobilePreview ? 'h-[240px]' : 'sm:rounded-3xl h-[240px] sm:h-[380px]'
                            } overflow-hidden bg-[#F8FAFC]`}
                            style={{
                                opacity:
                                    !isMobilePreview &&
                                    hasGedungPhoto &&
                                    introPhase !== 'fading' &&
                                    introPhase !== 'done'
                                        ? 0
                                        : 1,
                            }}
                        >
                            {data.foto_gedung_sekolah && !gedungImgFailed ? (
                                <img
                                    src={data.foto_gedung_sekolah}
                                    alt={data.nama_sekolah || 'Gedung SMK PGRI Gumelar'}
                                    className="absolute inset-0 w-full h-full object-cover"
                                    onError={() => setGedungImgFailed(true)}
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                                    <div className="w-16 h-16 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                        <IconBuilding size={32} stroke={1.6} />
                                    </div>
                                    <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                        {data.nama_sekolah || 'SMK PGRI Gumelar'}
                                    </p>
                                    <p className="font-body text-xs text-[#525252]">
                                        Foto gedung sekolah dapat diatur melalui Panel Admin CMS.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* SEKSI VISI & MISI SEKOLAH */}
            {(data.teks_visi || poinMisi.length > 0) && (
                <section
                    className={`${
                        isMobilePreview ? 'py-12' : 'py-16 lg:py-24'
                    } bg-[#F8FAFC] border-t border-stroke-card`}
                >
                    <div
                        className={`max-w-screen-2xl mx-auto px-4 ${
                            isMobilePreview ? 'space-y-12' : 'sm:px-6 lg:px-10 space-y-16 lg:space-y-24'
                        }`}
                    >
                        <ScrollReveal variant="fade-up" className="text-center space-y-2.5">
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Arah dan Tujuan Kami
                            </span>
                            <h2
                                className={`font-heading text-2xl ${
                                    isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                                } font-extrabold text-[#1f1f1f] tracking-tight`}
                            >
                                <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                    {renderHighlightedTitle(
                                        data.judul_visi_misi || 'Visi & Misi SMK PGRI Gumelar',
                                        ['Misi']
                                    )}
                                </SplitTextReveal>
                            </h2>
                        </ScrollReveal>

                        {data.teks_visi && (
                            <div
                                className={`max-w-5xl mx-auto grid grid-cols-1 ${
                                    isMobilePreview ? 'gap-6' : 'lg:grid-cols-12 gap-8 lg:gap-12'
                                } items-center`}
                            >
                                <ScrollReveal variant="fade-right" className={`${isMobilePreview ? 'text-center' : 'lg:col-span-5 text-center lg:text-left'}`}>
                                    <h3
                                        className={`font-heading text-3xl ${
                                            isMobilePreview ? '' : 'sm:text-4xl lg:text-[42px]'
                                        } font-extrabold text-[#4F6DF5] tracking-tight leading-[1.15]`}
                                    >
                                        Visi
                                        <br />
                                        Sekolah
                                    </h3>
                                </ScrollReveal>

                                <ScrollReveal variant="fade-left" delay={100} className={`${isMobilePreview ? '' : 'lg:col-span-7'} space-y-3`}>
                                    <div className={`flex justify-center ${isMobilePreview ? '' : 'lg:justify-start'}`}>
                                        <span
                                            aria-hidden="true"
                                            className={`font-number font-bold text-6xl ${
                                                isMobilePreview ? '' : 'sm:text-[72px]'
                                            } leading-[0.7] text-[#4F6DF5] select-none block pt-3`}
                                        >
                                            “
                                        </span>
                                    </div>
                                    <p
                                        className={`font-body italic text-base ${
                                            isMobilePreview ? '' : 'sm:text-lg lg:text-[19px] lg:pl-4'
                                        } text-[#1f1f1f] text-center leading-relaxed whitespace-pre-line`}
                                    >
                                        {data.teks_visi}
                                    </p>
                                </ScrollReveal>
                            </div>
                        )}

                        {poinMisi.length > 0 &&
                            (() => {
                                const leftCount = Math.ceil(poinMisi.length / 2);
                                const leftMisi = poinMisi
                                    .slice(0, leftCount)
                                    .map((text, idx) => ({ num: idx + 1, text }));
                                const rightMisi = poinMisi
                                    .slice(leftCount)
                                    .map((text, idx) => ({ num: leftCount + idx + 1, text }))
                                    .reverse();

                                const getArchClass = (idx, total, side) => {
                                    if (total < 3) return '';
                                    const isEdge = idx === 0 || idx === total - 1;
                                    if (isEdge) {
                                        return side === 'left'
                                            ? 'lg:translate-x-6 xl:translate-x-10'
                                            : 'lg:-translate-x-6 xl:-translate-x-10';
                                    }
                                    return side === 'left'
                                        ? 'lg:-translate-x-6 xl:-translate-x-10'
                                        : 'lg:translate-x-6 xl:translate-x-10';
                                };

                                return (
                                    <div className="max-w-screen-xl mx-auto">
                                        {/* Mobile & Tablet */}
                                        <div className={`${isMobilePreview ? 'space-y-6' : 'lg:hidden space-y-8'}`}>
                                            <h3
                                                className={`font-heading text-3xl ${
                                                    isMobilePreview ? '' : 'sm:text-4xl'
                                                } font-extrabold text-[#4F6DF5] text-center leading-[1.15]`}
                                            >
                                                Misi Sekolah
                                            </h3>
                                            <div
                                                className={`grid grid-cols-1 ${
                                                    isMobilePreview ? 'gap-6' : 'sm:grid-cols-2 gap-8'
                                                }`}
                                            >
                                                {poinMisi.map((poin, idx) => (
                                                    <div key={idx} className="flex items-start gap-3.5">
                                                        <span className="font-number text-2xl font-bold text-[#4F6DF5] shrink-0 leading-none pt-0.5">
                                                            {String(idx + 1).padStart(2, '0')}
                                                        </span>
                                                        <p className="font-body text-sm text-[#525252] leading-relaxed">
                                                            {poin}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Desktop */}
                                        {!isMobilePreview && (
                                            <div className="hidden lg:grid lg:grid-cols-12 items-center gap-8 xl:gap-12">
                                                <div className="lg:col-span-4 flex flex-col gap-16 xl:gap-20">
                                                    {leftMisi.map((item, idx) => (
                                                        <div
                                                            key={item.num}
                                                            className={`transition-transform ${getArchClass(
                                                                idx,
                                                                leftMisi.length,
                                                                'left'
                                                            )}`}
                                                        >
                                                            <ScrollReveal
                                                                variant="fade-right"
                                                                delay={idx * 90}
                                                                className="flex items-start justify-end gap-4 text-right"
                                                            >
                                                                <p className="font-body text-xs xl:text-[13px] text-[#525252] leading-relaxed max-w-[260px]">
                                                                    {item.text}
                                                                </p>
                                                                <span className="font-number text-2xl xl:text-[26px] font-bold text-[#4F6DF5] shrink-0 leading-none pt-0.5">
                                                                    {String(item.num).padStart(2, '0')}
                                                                </span>
                                                            </ScrollReveal>
                                                        </div>
                                                    ))}
                                                </div>

                                                <ScrollReveal variant="scale-up" delay={120} className="lg:col-span-4 flex items-center justify-center px-6">
                                                    <h3 className="font-heading text-3xl xl:text-[42px] font-extrabold text-[#4F6DF5] text-center tracking-tight leading-[1.15]">
                                                        Misi
                                                        <br />
                                                        Sekolah
                                                    </h3>
                                                </ScrollReveal>

                                                <div className="lg:col-span-4 flex flex-col gap-16 xl:gap-20">
                                                    {rightMisi.map((item, idx) => (
                                                        <div
                                                            key={item.num}
                                                            className={`transition-transform ${getArchClass(
                                                                idx,
                                                                rightMisi.length,
                                                                'right'
                                                            )}`}
                                                        >
                                                            <ScrollReveal
                                                                variant="fade-left"
                                                                delay={idx * 90}
                                                                className="flex items-start justify-start gap-4 text-left"
                                                            >
                                                                <span className="font-number text-2xl xl:text-[26px] font-bold text-[#4F6DF5] shrink-0 leading-none pt-0.5">
                                                                    {String(item.num).padStart(2, '0')}
                                                                </span>
                                                                <p className="font-body text-xs xl:text-[13px] text-[#525252] leading-relaxed max-w-[260px]">
                                                                    {item.text}
                                                                </p>
                                                            </ScrollReveal>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}
                    </div>
                </section>
            )}

            {/* SEKSI IDENTITAS & LEGALITAS SEKOLAH */}
            {(legalitasItems.length > 0 || (data.foto_legalitas && !legalitasImgFailed)) && (
                <section
                    className={`${
                        isMobilePreview ? 'py-12' : 'py-16 lg:py-24'
                    } bg-white border-t border-stroke-card`}
                >
                    <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                        <div
                            className={`grid grid-cols-1 ${
                                isMobilePreview ? 'gap-8' : 'lg:grid-cols-12 gap-10 lg:gap-14'
                            } items-stretch`}
                        >
                            <ScrollReveal variant="fade-right" className={`${isMobilePreview ? '' : 'lg:col-span-6'} flex flex-col justify-between gap-8`}>
                                <div className="space-y-3">
                                    <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                        Identitas &amp; Legalitas
                                    </span>
                                    <h2
                                        className={`max-w-[360px] ${
                                            isMobilePreview ? '' : 'sm:max-w-[420px] sm:text-3xl lg:text-4xl'
                                        } font-heading text-2xl font-extrabold text-[#1f1f1f] tracking-tight leading-tight`}
                                    >
                                        <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                            {renderHighlightedTitle(
                                                data.judul_legalitas ||
                                                    'Terdaftar dan Memiliki {Legalitas} Resmi',
                                                ['Legalitas']
                                            )}
                                        </SplitTextReveal>
                                    </h2>
                                    {data.keterangan_legalitas && (
                                        <p
                                            className={`font-body text-sm ${
                                                isMobilePreview ? '' : 'sm:text-[15px]'
                                            } text-[#525252] leading-relaxed`}
                                        >
                                            {data.keterangan_legalitas}
                                        </p>
                                    )}
                                </div>

                                {legalitasItems.length > 0 && (
                                    <SpotlightCard className="rounded-3xl">
                                    <div
                                        className={`bg-white rounded-3xl border border-slate-200/80 shadow-xs ${
                                            isMobilePreview ? 'p-4' : 'p-5 sm:p-7'
                                        } text-left`}
                                    >
                                        <div className="overflow-x-auto rounded-xl">
                                            <table className={`w-full text-xs ${isMobilePreview ? '' : 'sm:text-sm'}`}>
                                                <thead>
                                                    <tr className="bg-[#EEF2FF] text-blue-600 font-bold">
                                                        <th
                                                            scope="col"
                                                            className={`w-[44%] ${
                                                                isMobilePreview ? '' : 'sm:w-[42%]'
                                                            } px-4 py-3.5 text-left rounded-l-xl`}
                                                        >
                                                            Identitas
                                                        </th>
                                                        <th scope="col" className="px-4 py-3.5 text-left rounded-r-xl">
                                                            Keterangan
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {legalitasItems.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                                                            <th
                                                                scope="row"
                                                                className="px-4 py-3.5 font-normal text-slate-700 align-middle"
                                                            >
                                                                {item.label}
                                                            </th>
                                                            <td className="px-4 py-3.5 font-bold text-slate-900 break-words align-middle">
                                                                {item.value}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    </SpotlightCard>
                                )}
                            </ScrollReveal>

                            <ScrollReveal variant="curtain-up" delay={120} duration={900} className={isMobilePreview ? '' : 'lg:col-span-6'}>
                                <div
                                    className={`relative ${
                                        isMobilePreview ? 'h-64' : 'h-72 sm:h-96 lg:h-full sm:rounded-3xl'
                                    } rounded-2xl overflow-hidden border border-slate-200/80 bg-[#F8FAFC] flex items-center justify-center`}
                                >
                                    {data.foto_legalitas && !legalitasImgFailed ? (
                                        <img
                                            src={data.foto_legalitas}
                                            alt="Dokumen Legalitas SMK PGRI Gumelar"
                                            loading="lazy"
                                            decoding="async"
                                            className={`w-full h-full object-cover ${
                                                isMobilePreview ? '' : 'lg:absolute lg:inset-0'
                                            }`}
                                            onError={() => setLegalitasImgFailed(true)}
                                        />
                                    ) : (
                                        <div className="p-8 text-center space-y-3">
                                            <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                                <IconBuildingBank size={30} stroke={1.6} />
                                            </div>
                                            <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                                {data.nama_sekolah || 'SMK PGRI Gumelar'}
                                            </p>
                                            <p className="font-body text-xs text-[#525252]">
                                                Foto dokumen legalitas dapat diatur melalui Panel Admin CMS.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
