import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, {
    MagneticWrap,
    SplitTextReveal,
} from '@/Components/Public/ScrollReveal';
import {
    IconDownload,
    IconMaximize,
    IconSitemap,
    IconX,
    IconZoomIn,
    IconZoomOut,
} from '@tabler/icons-react';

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

export default function StrukturContent({
    struktur = null,
    header = null,
    preview = false,
    isMobilePreview = false,
}) {
    const [imgFailed, setImgFailed] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [zoomLevel, setZoomLevel] = useState(1);

    useEffect(() => {
        setImgFailed(false);
    }, [struktur?.gambar_bagan_struktur]);

    const data = struktur || {};

    const judulTampil =
        header?.judul_header ||
        header?.judul_halaman ||
        data.judul_halaman ||
        'Mengenal {Struktur Organisasi} Sekolah';

    const subjudulTampil =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        data.subjudul_halaman ||
        'Struktur organisasi SMK PGRI Gumelar menunjukkan susunan kepemimpinan dan pembagian tanggung jawab dalam mendukung kegiatan pendidikan serta operasional sekolah.';

    const baganSrc = data.gambar_bagan_struktur && !imgFailed ? data.gambar_bagan_struktur : null;

    useEffect(() => {
        if (!lightboxOpen) return undefined;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setLightboxOpen(false);
            } else if (event.key === '+' || event.key === '=') {
                setZoomLevel((prev) => Math.min(2.5, Number((prev + 0.25).toFixed(2))));
            } else if (event.key === '-') {
                setZoomLevel((prev) => Math.max(0.75, Number((prev - 0.25).toFixed(2))));
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [lightboxOpen]);

    const openLightbox = () => {
        if (!baganSrc) return;
        setZoomLevel(1);
        setLightboxOpen(true);
    };

    return (
        <>
            <div className={`bg-white ${preview ? '' : 'min-h-screen'}`}>
                {/* HEADER HALAMAN */}
                <section className={`${isMobilePreview ? 'pt-10 pb-6' : 'pt-14 pb-8 lg:pt-16 lg:pb-10'}`}>
                    <div
                        className={`max-w-4xl mx-auto px-4 ${
                            isMobilePreview ? '' : 'sm:px-6'
                        } text-center space-y-3`}
                    >
                        <ScrollReveal variant="fade-in" immediate delay={40}>
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Profil Sekolah
                            </span>
                        </ScrollReveal>
                        <h1
                            className={`font-heading text-3xl ${
                                isMobilePreview ? '' : 'sm:text-4xl lg:text-[40px]'
                            } font-extrabold text-[#1f1f1f] tracking-tight leading-tight`}
                        >
                            <SplitTextReveal immediate baseDelay={80} stagger={42} duration={750}>
                                {renderHighlightedTitle(judulTampil, [
                                    'Struktur Organisasi',
                                    'Organisasi',
                                    'Struktur',
                                ])}
                            </SplitTextReveal>
                        </h1>
                        <ScrollReveal variant="blur-up" immediate delay={180}>
                            <p
                                className={`font-body text-sm ${
                                    isMobilePreview ? '' : 'sm:text-base'
                                } text-[#525252] max-w-2xl mx-auto leading-relaxed whitespace-pre-line`}
                            >
                                {subjudulTampil}
                            </p>
                        </ScrollReveal>
                    </div>
                </section>

                {/* BAGAN STRUKTUR ORGANISASI */}
                <section className={`${isMobilePreview ? 'pb-12' : 'pb-16 lg:pb-24'}`}>
                    <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                        <div className="max-w-6xl mx-auto">
                            {baganSrc && (
                                <ScrollReveal variant="fade-up" immediate delay={220} className={`flex items-center justify-end gap-2.5 ${isMobilePreview ? 'mb-3' : 'mb-3.5 sm:mb-4'}`}>
                                    <button
                                        type="button"
                                        onClick={openLightbox}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white font-body text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        <IconMaximize size={15} />
                                        <span>Perbesar</span>
                                    </button>
                                    <MagneticWrap strength={0.18}>
                                        <a
                                            href={baganSrc}
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-stroke-card hover:border-[#4F6DF5]/50 bg-white text-[#525252] hover:text-[#4F6DF5] shadow-xs font-body text-xs font-semibold transition-colors"
                                        >
                                            <IconDownload size={15} />
                                            <span>Unduh</span>
                                        </a>
                                    </MagneticWrap>
                                </ScrollReveal>
                            )}

                            <ScrollReveal
                                variant="curtain-up"
                                immediate
                                delay={260}
                                duration={900}
                                className={`rounded-2xl ${
                                    isMobilePreview ? '' : 'sm:rounded-3xl'
                                } bg-[#F4F5F7] border border-slate-200/70 overflow-hidden`}
                            >
                                {baganSrc ? (
                                    <button
                                        type="button"
                                        onClick={openLightbox}
                                        className={`group w-full block bg-white p-3 ${
                                            isMobilePreview ? '' : 'sm:p-5'
                                        } focus:outline-none focus:ring-2 focus:ring-[#4F6DF5]/40 cursor-zoom-in`}
                                        aria-label="Perbesar gambar bagan struktur organisasi"
                                    >
                                        <img
                                            src={baganSrc}
                                            alt="Bagan Struktur Organisasi SMK PGRI Gumelar"
                                            onError={() => setImgFailed(true)}
                                            className="w-full h-auto max-h-[780px] object-contain mx-auto rounded-xl transition-transform duration-300 group-hover:scale-[1.01]"
                                        />
                                    </button>
                                ) : (
                                    <div
                                        className={`${
                                            isMobilePreview ? 'min-h-[300px]' : 'min-h-[360px] sm:min-h-[460px]'
                                        } px-6 py-16 flex flex-col items-center justify-center text-center space-y-3`}
                                    >
                                        <div className="w-16 h-16 rounded-full bg-white text-[#4F6DF5] shadow-xs flex items-center justify-center">
                                            <IconSitemap size={30} stroke={1.6} />
                                        </div>
                                        <h2
                                            className={`font-heading text-base ${
                                                isMobilePreview ? '' : 'sm:text-lg'
                                            } font-bold text-[#1f1f1f]`}
                                        >
                                            Bagan Struktur Organisasi Belum Tersedia
                                        </h2>
                                        <p
                                            className={`font-body text-xs ${
                                                isMobilePreview ? '' : 'sm:text-sm'
                                            } text-[#525252] max-w-md leading-relaxed`}
                                        >
                                            Gambar bagan struktur organisasi sekolah dapat diunggah dan diperbarui melalui Panel Admin CMS.
                                        </p>
                                    </div>
                                )}
                            </ScrollReveal>
                        </div>
                    </div>
                </section>
            </div>

            {/* LIGHTBOX PERBESAR BAGAN */}
            {lightboxOpen &&
                baganSrc &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex flex-col bg-slate-950/85 backdrop-blur-xs"
                        onClick={() => setLightboxOpen(false)}
                    >
                        <div
                            className="flex items-center justify-between gap-4 px-4 sm:px-8 py-4 text-white border-b border-white/10"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                <IconSitemap size={18} className="text-[#93C5FD] shrink-0" />
                                <span className="font-heading text-sm sm:text-base font-semibold truncate">
                                    Bagan Struktur Organisasi SMK PGRI Gumelar
                                </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setZoomLevel((prev) => Math.max(0.75, Number((prev - 0.25).toFixed(2))))
                                    }
                                    aria-label="Perkecil bagan"
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconZoomOut size={18} />
                                </button>
                                <span className="font-body text-xs font-medium min-w-[46px] text-center">
                                    {Math.round(zoomLevel * 100)}%
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setZoomLevel((prev) => Math.min(2.5, Number((prev + 0.25).toFixed(2))))
                                    }
                                    aria-label="Perbesar bagan"
                                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconZoomIn size={18} />
                                </button>
                                <a
                                    href={baganSrc}
                                    download
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Unduh bagan struktur organisasi"
                                    className="ml-1 inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition"
                                >
                                    <IconDownload size={16} />
                                    <span className="hidden sm:inline">Unduh</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setLightboxOpen(false)}
                                    aria-label="Tutup tampilan perbesar"
                                    className="ml-2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center">
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="bg-white rounded-2xl p-3 sm:p-5 shadow-2xl transition-transform duration-200 origin-center"
                                style={{ transform: `scale(${zoomLevel})` }}
                            >
                                <img
                                    src={baganSrc}
                                    alt="Bagan Struktur Organisasi SMK PGRI Gumelar"
                                    className="max-w-[90vw] max-h-[76vh] w-auto h-auto object-contain"
                                />
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
