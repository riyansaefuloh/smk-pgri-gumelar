import React, { useEffect, useState } from 'react';
import {
    IconArrowLeft,
    IconArrowRight,
    IconBuilding,
} from '@tabler/icons-react';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, {
    ParallaxBox,
    SplitTextReveal,
    TiltCard,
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

export default function SejarahContent({
    sejarah,
    header = null,
    isMobilePreview = false,
}) {
    const [imgFailed, setImgFailed] = useState(false);
    const [activeMilestone, setActiveMilestone] = useState(0);

    useEffect(() => {
        setImgFailed(false);
    }, [sejarah?.foto_sekolah]);

    const data = sejarah || {
        judul_sejarah: 'Dari Satu Atap Bersama, Menuju Gedung Sendiri',
        subjudul_sejarah: 'Perjalanan Kami',
        deskripsi_sejarah:
            'SMK PGRI Gumelar berdiri pada tahun 2014 di bawah naungan YPLP DM PGRI JT Kabupaten Banyumas, menempati satu gedung dan satu manajemen dengan SMA PGRI Gumelar. Peserta didiknya berasal dari berbagai SMP di sekitar kecamatan.\n\nSekolah kemudian tumbuh mandiri: manajemen terpisah pada 2018, gedung terpisah pada 2022, dan sejak 2026 kegiatan belajar berpusat di gedung baru di Plangon, Desa Cilangkap, lengkap dengan ruang praktik TSM sendiri.',
        foto_sekolah: '/images/sejarah-sekolah.jpg',
    };

    const judulTampil =
        header?.judul_halaman ||
        data.judul_sejarah ||
        'Dari Satu Atap Bersama, Menuju Gedung Sendiri';

    const eyebrowTampil =
        data.subjudul_sejarah && data.subjudul_sejarah.length <= 45
            ? data.subjudul_sejarah
            : 'Perjalanan Kami';

    const milestones = Array.isArray(data.daftar_milestone)
        ? data.daftar_milestone.filter(
              (item) => item && (item.tahun || item.judul || item.deskripsi)
          )
        : [];

    const judulMilestoneTampil =
        data.judul_milestone || 'Tonggak {Sejarah} Sekolah';

    return (
        <>
            {/* SEKSI UTAMA: SEJARAH SEKOLAH */}
            <section
                className={`${
                    isMobilePreview
                        ? 'py-10'
                        : 'py-10 lg:py-14 lg:min-h-[min(calc(100vh-5rem),880px)]'
                } bg-white flex items-center`}
            >
                <div className={`w-full max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <div
                        className={`grid grid-cols-1 ${
                            isMobilePreview ? 'gap-8' : 'lg:grid-cols-12 gap-8 lg:gap-14'
                        } items-center`}
                    >
                        <div className={`${isMobilePreview ? '' : 'lg:col-span-6'} space-y-5`}>
                            <div className="space-y-3">
                                <ScrollReveal variant="blur-up" immediate delay={40}>
                                    <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                        {eyebrowTampil}
                                    </span>
                                </ScrollReveal>

                                <h1
                                    className={`font-heading text-3xl ${
                                        isMobilePreview ? '' : 'sm:text-4xl lg:text-[40px]'
                                    } font-extrabold text-[#1f1f1f] tracking-tight leading-[1.2]`}
                                >
                                    <SplitTextReveal immediate baseDelay={90} stagger={40}>
                                        {renderHighlightedTitle(judulTampil, [
                                            'Satu Atap',
                                            'Gedung Sendiri',
                                        ])}
                                    </SplitTextReveal>
                                </h1>
                            </div>

                            <ScrollReveal variant="fade-up" immediate delay={200}>
                                <div
                                    className={`font-body text-sm ${
                                        isMobilePreview ? '' : 'sm:text-[15px]'
                                    } text-[#525252] leading-relaxed whitespace-pre-line`}
                                >
                                    {data.deskripsi_sejarah}
                                </div>
                            </ScrollReveal>
                        </div>

                        <ScrollReveal
                            variant="curtain-up"
                            immediate
                            delay={180}
                            duration={900}
                            className={isMobilePreview ? '' : 'lg:col-span-6'}
                        >
                            <TiltCard maxTilt={3}>
                                <div
                                    className={`rounded-2xl ${
                                        isMobilePreview
                                            ? 'h-[260px]'
                                            : 'sm:rounded-3xl h-[260px] sm:h-[360px] lg:h-[460px] xl:h-[500px]'
                                    } overflow-hidden bg-[#F8FAFC]`}
                                >
                                    {data.foto_sekolah && !imgFailed ? (
                                        <ParallaxBox speed={0.1} className="w-full h-full">
                                            <img
                                                src={data.foto_sekolah}
                                                alt={judulTampil}
                                                className="w-full h-full object-cover"
                                                onError={() => setImgFailed(true)}
                                            />
                                        </ParallaxBox>
                                    ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                                        <div className="w-16 h-16 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                            <IconBuilding size={32} stroke={1.6} />
                                        </div>
                                        <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                            SMK PGRI Gumelar
                                        </p>
                                        <p className="font-body text-xs text-[#525252]">
                                            Foto sejarah sekolah dapat diatur melalui Panel Admin CMS.
                                        </p>
                                    </div>
                                )}
                                </div>
                            </TiltCard>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* SEKSI MILESTONE PERJALANAN */}
            {milestones.length > 0 && (() => {
                const safeIndex = Math.min(
                    activeMilestone,
                    Math.max(milestones.length - 1, 0)
                );
                const currentMilestone = milestones[safeIndex];
                const upcomingMilestones = milestones.slice(safeIndex + 1);

                return (
                    <section
                        className={`${
                            isMobilePreview
                                ? 'py-12'
                                : 'py-16 lg:py-20 lg:min-h-[min(calc(100vh-5rem),880px)]'
                        } bg-[#F8FAFC] border-t border-stroke-card overflow-hidden flex flex-col justify-center`}
                    >
                        <ScrollReveal variant="fade-up" duration={700}>
                        <div className={`w-full max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                            <div className="space-y-2">
                                <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                    Jejak Langkah
                                </span>
                                <h2
                                    className={`font-heading text-xl ${
                                        isMobilePreview ? '' : 'sm:text-2xl lg:text-[26px]'
                                    } font-bold text-[#1f1f1f] tracking-tight`}
                                >
                                    {renderHighlightedTitle(judulMilestoneTampil, ['Sejarah'])}
                                </h2>
                            </div>

                            <div className={`${isMobilePreview ? 'mt-8' : 'mt-8 sm:mt-10'} flex items-end justify-between gap-6`}>
                                <div
                                    className={`font-number text-6xl ${
                                        isMobilePreview ? '' : 'sm:text-8xl lg:text-[112px]'
                                    } font-light tracking-tight text-[#4F6DF5] leading-none tabular-nums select-none`}
                                >
                                    {currentMilestone.tahun || '—'}
                                </div>

                                {milestones.length > 1 && (
                                    <div className={`flex items-center gap-2.5 pb-1 ${isMobilePreview ? '' : 'sm:pb-2'}`}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveMilestone((prev) => Math.max(prev - 1, 0))
                                            }
                                            disabled={safeIndex === 0}
                                            aria-label="Milestone sebelumnya"
                                            className={`w-10 h-10 ${
                                                isMobilePreview ? '' : 'sm:w-11 sm:h-11'
                                            } rounded-lg bg-white border border-stroke-card hover:border-[#4F6DF5]/40 hover:bg-[#EEF2FF] text-[#1f1f1f] hover:text-[#4F6DF5] flex items-center justify-center transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer`}
                                        >
                                            <IconArrowLeft size={18} stroke={1.8} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveMilestone((prev) =>
                                                    Math.min(prev + 1, milestones.length - 1)
                                                )
                                            }
                                            disabled={safeIndex === milestones.length - 1}
                                            aria-label="Milestone berikutnya"
                                            className={`w-10 h-10 ${
                                                isMobilePreview ? '' : 'sm:w-11 sm:h-11'
                                            } rounded-lg bg-white border border-stroke-card hover:border-[#4F6DF5]/40 hover:bg-[#EEF2FF] text-[#1f1f1f] hover:text-[#4F6DF5] flex items-center justify-center transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer`}
                                        >
                                            <IconArrowRight size={18} stroke={1.8} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={`relative mt-4 ${isMobilePreview ? '' : 'sm:mt-6'}`}>
                            <div
                                className="absolute inset-x-0 top-[36px] h-px bg-[#E2E8F0] pointer-events-none"
                                aria-hidden="true"
                            />

                            <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                                <div className={`flex flex-col ${isMobilePreview ? '' : 'md:flex-row'} items-start`}>
                                    <div
                                        className={`w-full ${
                                            isMobilePreview ? 'pr-0' : 'md:w-[42%] lg:w-[40%] pr-0 md:pr-8'
                                        } shrink-0`}
                                    >
                                        <div className="relative pt-[31px]">
                                            <span className="block w-2.5 h-2.5 rounded-full bg-[#4F6DF5] ring-4 ring-[#4F6DF5]/20" />
                                            <div
                                                className={`ml-[4.5px] border-l border-[#CBD5E1] pl-4 ${
                                                    isMobilePreview ? '' : 'sm:pl-5'
                                                } pt-4 pb-1 space-y-1.5 min-h-[120px] ${
                                                    isMobilePreview ? '' : 'lg:min-h-[140px]'
                                                }`}
                                            >
                                                {currentMilestone.judul && (
                                                    <h3
                                                        className={`font-heading text-base ${
                                                            isMobilePreview ? '' : 'sm:text-lg'
                                                        } font-bold text-[#1f1f1f]`}
                                                    >
                                                        {currentMilestone.judul}
                                                    </h3>
                                                )}
                                                {currentMilestone.deskripsi && (
                                                    <p className="font-body text-sm text-[#525252] leading-relaxed max-w-md">
                                                        {currentMilestone.deskripsi}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {!isMobilePreview && upcomingMilestones.length > 0 && (
                                        <div className="hidden md:grid flex-1 grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 pl-6 lg:pl-12">
                                            {upcomingMilestones
                                                .slice(0, 4)
                                                .map((item, idx) => {
                                                    const targetIndex = safeIndex + 1 + idx;
                                                    return (
                                                        <button
                                                            key={targetIndex}
                                                            type="button"
                                                            onClick={() => setActiveMilestone(targetIndex)}
                                                            className="group relative pt-[31px] text-left cursor-pointer focus:outline-none"
                                                        >
                                                            <span className="absolute top-0 left-0 font-number text-sm sm:text-base font-medium text-[#64748B] group-hover:text-[#4F6DF5] transition-colors tabular-nums">
                                                                {item.tahun || `#${targetIndex + 1}`}
                                                            </span>
                                                            <span className="block w-2.5 h-2.5 rounded-full bg-[#CBD5E1] group-hover:bg-[#4F6DF5] group-hover:scale-125 transition-all" />
                                                        </button>
                                                    );
                                                })}
                                        </div>
                                    )}
                                </div>

                                {milestones.length > 1 && (
                                    <div className={`mt-8 flex ${isMobilePreview ? '' : 'md:hidden'} flex-wrap items-center gap-2`}>
                                        {milestones.map((item, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => setActiveMilestone(idx)}
                                                className={`px-3 py-1 rounded-full text-xs font-number transition-colors cursor-pointer ${
                                                    idx === safeIndex
                                                        ? 'bg-[#4F6DF5] text-white font-semibold'
                                                        : 'bg-white border border-stroke-card text-[#525252] hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                                }`}
                                            >
                                                {item.tahun || `#${idx + 1}`}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        </ScrollReveal>
                    </section>
                );
            })()}
        </>
    );
}
