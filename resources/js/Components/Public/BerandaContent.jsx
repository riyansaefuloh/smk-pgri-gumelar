import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import {
    IconArrowLeft,
    IconArrowRight,
    IconBuildingFactory2,
    IconCalendar,
    IconClock,
    IconSchool,
    IconUser,
    IconX,
} from '@tabler/icons-react';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, {
    MagneticWrap,
    ParallaxBox,
    ScrollParallaxColumn,
    SplitTextReveal,
    SpotlightCard,
    TiltCard,
} from '@/Components/Public/ScrollReveal';

const FALLBACK_KARYA_IMAGES = [
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
];

const FALLBACK_EKSKUL_IMAGES = [
    'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
];

const FALLBACK_BERITA_IMAGE =
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80';

function formatTanggalIndo(raw) {
    if (!raw) return '';
    const iso = String(raw).slice(0, 10);
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(raw);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function stripHtmlText(html) {
    if (!html) return '';
    return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseArrayJson(raw) {
    if (Array.isArray(raw)) return raw;
    if (typeof raw !== 'string' || !raw.trim()) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function getAlumniRoleText(alumni) {
    if (alumni.nama_tempat_kerja) {
        return alumni.posisi_pekerjaan
            ? `${alumni.posisi_pekerjaan} ${alumni.nama_tempat_kerja}`
            : alumni.nama_tempat_kerja;
    }
    if (alumni.nama_kampus) {
        return alumni.program_studi
            ? `${alumni.program_studi} - ${alumni.nama_kampus}`
            : alumni.nama_kampus;
    }
    if (alumni.nama_usaha_bidang) {
        return alumni.nama_usaha_bidang;
    }
    return '';
}

function getAlumniMetaLine(alumni) {
    const alumniLabel = [
        'Alumni',
        alumni.program_keahlian || '',
        alumni.tahun_kelulusan || '',
    ]
        .filter(Boolean)
        .join(' ');
    const roleLabel = getAlumniRoleText(alumni);
    return roleLabel ? `${alumniLabel} | ${roleLabel}` : alumniLabel;
}

function buildWavyCardPath(seed = 1) {
    const W = 540;
    const H = 270;
    const inset = 8;
    const r = 18;
    const x0 = inset;
    const x1 = W - inset;
    const y0 = inset;
    const y1 = H - inset;
    const pts = [];

    const pushEdge = (ax, ay, bx, by, nx, ny, steps) => {
        for (let i = 0; i < steps; i++) {
            const t = i / steps;
            pts.push({
                x: ax + (bx - ax) * t,
                y: ay + (by - ay) * t,
                nx,
                ny,
                corner: false,
            });
        }
    };

    const pushCorner = (cx, cy, startDeg, endDeg, steps) => {
        for (let i = 0; i < steps; i++) {
            const a = ((startDeg + (endDeg - startDeg) * (i / steps)) * Math.PI) / 180;
            pts.push({
                x: cx + r * Math.cos(a),
                y: cy + r * Math.sin(a),
                nx: Math.cos(a),
                ny: Math.sin(a),
                corner: true,
            });
        }
    };

    pushEdge(x0 + r, y0, x1 - r, y0, 0, -1, 44);
    pushCorner(x1 - r, y0 + r, -90, 0, 3);
    pushEdge(x1, y0 + r, x1, y1 - r, 1, 0, 20);
    pushCorner(x1 - r, y1 - r, 0, 90, 3);
    pushEdge(x1 - r, y1, x0 + r, y1, 0, 1, 44);
    pushCorner(x0 + r, y1 - r, 90, 180, 3);
    pushEdge(x0, y1 - r, x0, y0 + r, -1, 0, 20);
    pushCorner(x0 + r, y0 + r, 180, 270, 3);

    const displaced = pts.map((p, idx) => {
        const w1 = Math.sin(idx * 1.05 + seed * 1.7);
        const w2 = Math.sin(idx * 1.63 + seed * 3.1);
        const w3 = Math.cos(idx * 0.47 + seed * 0.9);
        const amp = p.corner ? 1.0 : 3.1;
        const dn = (w1 * 0.5 + w2 * 0.32 + w3 * 0.18) * amp;
        return {
            x: p.x + p.nx * dn,
            y: p.y + p.ny * dn,
        };
    });

    const n = displaced.length;
    let d = `M ${displaced[0].x.toFixed(2)} ${displaced[0].y.toFixed(2)}`;
    for (let i = 0; i < n; i++) {
        const p0 = displaced[(i - 1 + n) % n];
        const p1 = displaced[i];
        const p2 = displaced[(i + 1) % n];
        const p3 = displaced[(i + 2) % n];
        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;
        d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    return `${d} Z`;
}

const TESTIMONI_WAVY_PATHS = {
    left: buildWavyCardPath(1.3),
    center: buildWavyCardPath(2.7),
    right: buildWavyCardPath(4.1),
};

function TestimoniQuoteCard({ alumni, featured = false, onClick = null, variant = 'center', isMobilePreview = false }) {
    const Wrapper = onClick ? 'button' : 'div';
    const wavyPath = TESTIMONI_WAVY_PATHS[variant] || TESTIMONI_WAVY_PATHS.center;

    return (
        <Wrapper
            {...(onClick ? { type: 'button', onClick } : {})}
            className={`relative w-full flex flex-col justify-between text-left transition-[opacity,transform] duration-200 ${
                featured
                    ? `min-h-[250px] ${isMobilePreview ? 'p-8 gap-6' : 'sm:min-h-[272px] p-8 sm:p-11 gap-6'} ${
                          onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
                      }`
                    : `min-h-[234px] ${isMobilePreview ? 'p-7 gap-5' : 'sm:min-h-[252px] p-7 sm:p-9 gap-5'} opacity-90 hover:opacity-100 hover:-translate-y-1 cursor-pointer`
            }`}
        >
            {/* Latar Bentuk Kartu dengan Garis Bergelombang Tidak Teratur */}
            <svg
                viewBox="0 0 540 270"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                style={
                    featured
                        ? {
                              filter: 'drop-shadow(0 20px 36px rgba(68, 92, 168, 0.16)) drop-shadow(0 6px 14px rgba(68, 92, 168, 0.09)) drop-shadow(0 0 18px rgba(68, 92, 168, 0.05))',
                          }
                        : undefined
                }
            >
                <path
                    d={wavyPath}
                    fill="#FFFFFF"
                    stroke={featured ? '#DCE4F5' : '#D8E0EB'}
                    strokeOpacity={featured ? '0.75' : '1'}
                    strokeWidth={featured ? '1' : '1.35'}
                    vectorEffect="non-scaling-stroke"
                />
            </svg>

            <p
                className={`relative z-10 font-body italic leading-relaxed line-clamp-5 ${
                    featured
                        ? `text-sm ${isMobilePreview ? '' : 'sm:text-[15.5px]'} text-[#1E293B]`
                        : `text-sm ${isMobilePreview ? '' : 'sm:text-[15px]'} text-[#334155]`
                }`}
            >
                <span className="font-number not-italic">“</span>
                {alumni.isi_testimoni_alumni}
                <span className="font-number not-italic">”</span>
            </p>

            <div className="relative z-10 flex items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6DF5] overflow-hidden flex items-center justify-center shrink-0">
                        {alumni.foto_profil_alumni ? (
                            <img
                                src={alumni.foto_profil_alumni}
                                alt={alumni.nama_lengkap_alumni}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <IconUser size={20} />
                        )}
                    </div>
                    <div className="min-w-0">
                        <h3 className={`font-heading text-sm ${isMobilePreview ? '' : 'sm:text-base'} font-bold text-[#1f1f1f] truncate`}>
                            {alumni.nama_lengkap_alumni}
                        </h3>
                        <p className="font-body text-xs text-[#64748B] truncate">
                            {getAlumniMetaLine(alumni)}
                        </p>
                    </div>
                </div>

                {!isMobilePreview && (
                    <span
                        aria-hidden="true"
                        className="font-number font-bold text-[76px] sm:text-[84px] leading-[0.68] text-[#DFE6FF] shrink-0 hidden sm:block select-none translate-y-3"
                    >
                        “
                    </span>
                )}
            </div>
        </Wrapper>
    );
}

function MitraLogoItem({ item }) {
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <div
            title={item.nama_mitra_industri}
            className="shrink-0 px-6 sm:px-10 lg:px-12 h-14 sm:h-16 flex items-center justify-center group"
        >
            {item.logo_mitra_industri && !imgFailed ? (
                <img
                    src={item.logo_mitra_industri}
                    alt={item.nama_mitra_industri}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImgFailed(true)}
                    className="max-h-11 sm:max-h-14 lg:max-h-16 max-w-[140px] sm:max-w-[170px] w-auto object-contain grayscale opacity-75 group-hover:opacity-100 group-hover:scale-105 transition-[opacity,transform] duration-200"
                />
            ) : (
                <div className="inline-flex items-center gap-2 text-[#525252] group-hover:text-[#1f1f1f] transition-colors whitespace-nowrap">
                    <IconBuildingFactory2 size={24} className="text-[#525252] shrink-0" />
                    <span className="font-heading text-xs sm:text-sm font-semibold">
                        {item.nama_mitra_industri}
                    </span>
                </div>
            )}
        </div>
    );
}

function MitraLogoRow({ items, direction = 'left' }) {
    if (!Array.isArray(items) || items.length === 0) return null;

    const repeatCount = Math.max(1, Math.ceil(8 / items.length));
    const halfItems = Array.from({ length: repeatCount }, () => items).flat();
    const durationSeconds = Math.max(24, halfItems.length * 3.5);
    const animClass = direction === 'right' ? 'animate-mitra-right' : 'animate-mitra-left';

    return (
        <div className="w-full overflow-hidden">
            <div
                style={{ animationDuration: `${durationSeconds}s` }}
                className={`flex w-max items-center will-change-transform ${animClass} group-hover/marquee:[animation-play-state:paused]`}
            >
                <div className="flex items-center shrink-0">
                    {halfItems.map((item, idx) => (
                        <MitraLogoItem key={`a-${item.id || idx}-${idx}`} item={item} />
                    ))}
                </div>
                <div className="flex items-center shrink-0" aria-hidden="true">
                    {halfItems.map((item, idx) => (
                        <MitraLogoItem key={`b-${item.id || idx}-${idx}`} item={item} />
                    ))}
                </div>
            </div>
        </div>
    );
}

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

export default function BerandaContent({
    beranda,
    jurusan = [],
    karya_terbaru = [],
    ekstrakurikuler = [],
    berita_terbaru = [],
    mitra_dudi = [],
    testimoni_alumni = [],
    preview = false,
    isMobilePreview = false,
}) {
    const [heroImgFailed, setHeroImgFailed] = useState(false);
    const [heroReady, setHeroReady] = useState(isMobilePreview);
    const heroContentRef = useRef(null);

    useEffect(() => {
        if (isMobilePreview) {
            setHeroReady(true);
            return undefined;
        }
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            setHeroReady(true);
            return undefined;
        }
        let raf2;
        const raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(() => setHeroReady(true));
        });

        let scrollRaf = null;
        const onScroll = () => {
            if (scrollRaf !== null) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = null;
                const el = heroContentRef.current;
                if (!el) return;
                const y = window.scrollY || 0;
                const vh = window.innerHeight || 800;
                const ratio = Math.min(Math.max(y / vh, 0), 1);
                el.style.transform = `translate3d(0, ${(ratio * -44).toFixed(2)}px, 0)`;
                el.style.opacity = String((1 - ratio * 0.75).toFixed(3));
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(raf1);
            if (raf2) cancelAnimationFrame(raf2);
            if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
            window.removeEventListener('scroll', onScroll);
        };
    }, [isMobilePreview]);
    const [kepsekImgFailed, setKepsekImgFailed] = useState(false);
    const [bannerImgFailed, setBannerImgFailed] = useState(false);
    const [sambutanExpanded, setSambutanExpanded] = useState(false);
    const [previewKarya, setPreviewKarya] = useState(null);
    const [previewEkskul, setPreviewEkskul] = useState(null);
    const [previewTestimoni, setPreviewTestimoni] = useState(null);
    const [activeTestimoniIdx, setActiveTestimoniIdx] = useState(0);
    const [testimoniDir, setTestimoniDir] = useState(null);
    const [testimoniPaused, setTestimoniPaused] = useState(false);
    const [dragOffsetX, setDragOffsetX] = useState(0);
    const dragStartXRef = useRef(null);
    const dragMovedRef = useRef(false);

    useEffect(() => {
        setHeroImgFailed(false);
    }, [beranda?.gambar_hero]);

    useEffect(() => {
        setKepsekImgFailed(false);
    }, [beranda?.foto_kepala_sekolah]);

    useEffect(() => {
        setBannerImgFailed(false);
    }, [beranda?.gambar_banner_bawah]);

    const totalTestimoni = Array.isArray(testimoni_alumni) ? testimoni_alumni.length : 0;
    const safeTestimoniIdx = totalTestimoni > 0 ? activeTestimoniIdx % totalTestimoni : 0;

    const goToTestimoni = (nextIndex, dir = 'next') => {
        if (totalTestimoni <= 1) return;
        const normalized = ((nextIndex % totalTestimoni) + totalTestimoni) % totalTestimoni;
        if (normalized === safeTestimoniIdx) return;
        setTestimoniDir(dir);
        setActiveTestimoniIdx(normalized);
    };

    const handlePrevTestimoni = () => {
        if (totalTestimoni <= 1) return;
        setTestimoniDir('prev');
        setActiveTestimoniIdx((prev) => (prev - 1 + totalTestimoni) % totalTestimoni);
    };

    const handleNextTestimoni = () => {
        if (totalTestimoni <= 1) return;
        setTestimoniDir('next');
        setActiveTestimoniIdx((prev) => (prev + 1) % totalTestimoni);
    };

    const handleTestimoniPointerDown = (event) => {
        if (totalTestimoni <= 1) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        dragStartXRef.current = event.clientX;
        dragMovedRef.current = false;
        setTestimoniPaused(true);
    };

    const handleTestimoniPointerMove = (event) => {
        if (dragStartXRef.current === null) return;
        const deltaX = event.clientX - dragStartXRef.current;
        if (Math.abs(deltaX) > 8) {
            dragMovedRef.current = true;
            setDragOffsetX(Math.max(-90, Math.min(90, deltaX * 0.45)));
        }
    };

    const handleTestimoniPointerEnd = (event) => {
        if (dragStartXRef.current === null) return;
        const deltaX = event.clientX - dragStartXRef.current;
        dragStartXRef.current = null;
        setDragOffsetX(0);
        setTestimoniPaused(false);

        if (dragMovedRef.current) {
            if (deltaX <= -45) {
                handleNextTestimoni();
            } else if (deltaX >= 45) {
                handlePrevTestimoni();
            }
            window.setTimeout(() => {
                dragMovedRef.current = false;
            }, 0);
        }
    };

    useEffect(() => {
        if (totalTestimoni <= 1 || testimoniPaused || previewTestimoni) return undefined;
        const timer = window.setInterval(() => {
            setTestimoniDir('next');
            setActiveTestimoniIdx((prev) => (prev + 1) % totalTestimoni);
        }, 5500);
        return () => window.clearInterval(timer);
    }, [totalTestimoni, testimoniPaused, previewTestimoni]);

    useEffect(() => {
        if (!previewKarya && !previewEkskul && !previewTestimoni) return undefined;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setPreviewKarya(null);
                setPreviewEkskul(null);
                setPreviewTestimoni(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [previewKarya, previewEkskul, previewTestimoni]);

    const dataBeranda = beranda || {
        judul_hero: 'Membangun Generasi Terampil dan Siap Menghadapi Masa Depan',
        subjudul_hero:
            'Kenali SMK PGRI Gumelar sebagai tempat untuk mengembangkan potensi, mengasah keterampilan, dan mempersiapkan diri menghadapi dunia kerja maupun pendidikan lanjutan.',
        gambar_hero: '/images/hero-default.jpg',
        nama_kepala_sekolah: 'Ratna Dewi Astuti, S.Pd.',
        foto_kepala_sekolah: '/images/kepala-sekolah.jpg',
        teks_sambutan:
            'Selamat datang di website resmi SMK PGRI Gumelar. Website ini menjadi sarana bagi masyarakat untuk mengenal sekolah dan memperoleh informasi pendidikan.',
        judul_banner_bawah: 'Masa Depan Cerah Dimulai dari Sini!',
        subjudul_banner_bawah:
            'Bergabunglah dengan SMK PGRI Gumelar, kembangkan keterampilanmu, dan persiapkan diri untuk meraih masa depan yang kamu impikan.',
        gambar_banner_bawah: '/images/banner-bawah.jpg',
    };

    const preventNavInPreview = preview ? (e) => e.preventDefault() : undefined;

    return (
        <>
            {/* HERO SECTION FULL-BLEED */}
            <section
                className={`relative ${
                    isMobilePreview ? 'min-h-[560px]' : 'min-h-[88vh] sm:min-h-screen'
                } flex items-center justify-center overflow-hidden bg-pub-dark text-white`}
            >
                {dataBeranda.gambar_hero && !heroImgFailed ? (
                    <ParallaxBox speed={isMobilePreview ? 0 : 0.16} className="absolute inset-0 pointer-events-none">
                        <img
                            src={dataBeranda.gambar_hero}
                            alt="SMK PGRI Gumelar"
                            className="w-full h-full object-cover will-change-transform"
                            style={{
                                transform: heroReady ? 'scale(1)' : 'scale(1.09)',
                                transition: 'transform 1500ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                            onError={() => setHeroImgFailed(true)}
                        />
                    </ParallaxBox>
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-brand-800 to-slate-950" />
                )}

                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_52%,rgba(15,23,42,0.55)_0%,rgba(15,23,42,0.22)_55%,transparent_85%)] pointer-events-none" />

                <div
                    ref={heroContentRef}
                    className={`relative z-10 max-w-4xl mx-auto px-4 ${
                        isMobilePreview ? '' : 'sm:px-6 lg:px-8'
                    } pt-24 pb-20 text-center space-y-6 will-change-transform`}
                >
                    <h1
                        className={`font-heading text-3xl ${
                            isMobilePreview ? '' : 'sm:text-5xl lg:text-[54px]'
                        } font-extrabold tracking-tight leading-[1.24] text-white drop-shadow-xs`}
                    >
                        <SplitTextReveal immediate baseDelay={80} stagger={50} duration={900}>
                            {renderHighlightedTitle(dataBeranda.judul_hero || '', ['Terampil', 'Menghadapi'])}
                        </SplitTextReveal>
                    </h1>

                    <ScrollReveal immediate variant="blur-up" delay={220} duration={750} distance={18}>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-white/95 max-w-2xl mx-auto leading-relaxed`}
                        >
                            {dataBeranda.subjudul_hero}
                        </p>
                    </ScrollReveal>

                    <ScrollReveal immediate variant="fade-up" delay={340} duration={700} distance={16}>
                        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                            <MagneticWrap>
                                <Link
                                    href="/spmb/daftar"
                                    onClick={preventNavInPreview}
                                    className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-medium shadow-lg shadow-[#4F6DF5]/30 transition-all"
                                >
                                    <span>Daftar Sekarang</span>
                                    <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                        <IconArrowRight size={15} stroke={2.4} />
                                    </span>
                                </Link>
                            </MagneticWrap>

                            <Link
                                href="/profil/tentang"
                                onClick={preventNavInPreview}
                                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-[#4F6DF5] bg-slate-950/30 hover:bg-white/10 text-[#4F6DF5] hover:text-white font-body text-sm font-medium backdrop-blur-xs transition-colors"
                            >
                                Jelajahi Profil
                            </Link>
                        </div>
                    </ScrollReveal>
                </div>

                {!isMobilePreview && (
                    <div
                        aria-hidden="true"
                        className="hidden sm:flex flex-col items-center gap-2 absolute bottom-7 left-1/2 -translate-x-1/2 z-10 pointer-events-none transition-opacity duration-700"
                        style={{ opacity: heroReady ? 0.85 : 0, transitionDelay: '550ms' }}
                    >
                        <span className="font-badge text-[10px] tracking-[0.2em] uppercase text-white/75">
                            Scroll
                        </span>
                        <span className="w-px h-8 bg-gradient-to-b from-white/80 to-transparent animate-pulse" />
                    </div>
                )}
            </section>

            {/* SAMBUTAN KEPALA SEKOLAH */}
            <section className={`${isMobilePreview ? 'py-14' : 'py-16 lg:py-24'} bg-white`}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <div
                        className={`grid grid-cols-1 ${
                            isMobilePreview ? 'gap-8' : 'lg:grid-cols-12 gap-10 lg:gap-14'
                        } items-center`}
                    >
                        <ScrollReveal
                            variant="curtain-up"
                            duration={850}
                            className={`${
                                isMobilePreview ? '' : 'lg:col-span-4 lg:justify-start'
                            } flex justify-center`}
                        >
                            <div
                                className={`relative w-full max-w-[280px] ${
                                    isMobilePreview ? 'p-4' : 'sm:max-w-none sm:w-80 lg:w-[360px] p-4 sm:p-5'
                                } aspect-[3/4]`}
                            >
                                <svg
                                    viewBox="0 0 320 426"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="absolute inset-0 w-full h-full pointer-events-none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M 1 1 L 204 1 A 115 115 0 0 1 319 116 L 319 425 L 1 425 Z"
                                        stroke="#4F6DF5"
                                        strokeOpacity="0.45"
                                        strokeWidth="1.5"
                                        strokeDasharray="12 10"
                                    />
                                </svg>
                                <div className="w-full h-full rounded-tr-[98px] bg-[#F8FAFC] overflow-hidden flex flex-col items-center justify-center relative z-10">
                                    {dataBeranda.foto_kepala_sekolah && !kepsekImgFailed ? (
                                        <img
                                            src={dataBeranda.foto_kepala_sekolah}
                                            alt={dataBeranda.nama_kepala_sekolah}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover object-top"
                                            onError={() => setKepsekImgFailed(true)}
                                        />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                                            <div className="w-20 h-20 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                                <IconSchool size={40} />
                                            </div>
                                            <span className="font-badge text-xs text-[#4F6DF5]">
                                                Kepala Sekolah
                                            </span>
                                            <h4 className="font-heading text-base font-bold text-[#1f1f1f]">
                                                {dataBeranda.nama_kepala_sekolah}
                                            </h4>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal variant="fade-left" delay={120} duration={800} distance={24} className={`${isMobilePreview ? '' : 'lg:col-span-8'} space-y-5`}>
                            <div className="space-y-2">
                                <span className="font-badge inline-block text-xs text-[#4F6DF5]">
                                    Sambutan Kepala Sekolah
                                </span>
                                <h2
                                    className={`font-heading text-2xl ${
                                        isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                                    } font-extrabold text-[#1f1f1f] tracking-tight leading-tight max-w-lg`}
                                >
                                    <SplitTextReveal baseDelay={60} stagger={42} duration={700}>
                                        {renderHighlightedTitle(
                                            dataBeranda.judul_sambutan ||
                                                'Sambutan Kepala Sekolah SMK PGRI Gumelar',
                                            ['Kepala', 'Sekolah', 'PGRI']
                                        )}
                                    </SplitTextReveal>
                                </h2>
                            </div>

                            <ScrollReveal variant="scale-up" delay={160} duration={600} className="text-[#4F6DF5] select-none" aria-hidden="true">
                                <span
                                    className={`font-number font-bold text-6xl ${
                                        isMobilePreview ? '' : 'sm:text-[72px]'
                                    } leading-[0.7] block pt-3`}
                                >
                                    “
                                </span>
                            </ScrollReveal>

                            <div
                                className={`${
                                    isMobilePreview ? 'pl-5' : 'pl-5 sm:pl-6'
                                } ml-1 border-l border-[#4F6DF5]/35 space-y-2`}
                            >
                                <div
                                    className={`max-h-56 ${isMobilePreview ? '' : 'sm:max-h-60'} ${
                                        sambutanExpanded ? 'overflow-y-auto pr-2' : 'overflow-hidden'
                                    }`}
                                >
                                    <p
                                        className={`font-body italic text-sm ${
                                            isMobilePreview ? '' : 'sm:text-[15px]'
                                        } text-[#525252] leading-relaxed whitespace-pre-line`}
                                    >
                                        {dataBeranda.teks_sambutan}
                                    </p>
                                </div>

                                {(dataBeranda.teks_sambutan || '').length > 220 && (
                                    <div className="flex justify-end pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setSambutanExpanded((prev) => !prev)}
                                            className="font-body text-xs font-medium text-[#4F6DF5] hover:underline focus:outline-none"
                                        >
                                            {sambutanExpanded ? 'Tutup' : 'Baca Selengkapnya'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="pt-1">
                                <p
                                    className={`font-heading text-base ${
                                        isMobilePreview ? '' : 'sm:text-lg'
                                    } font-bold text-[#1f1f1f]`}
                                >
                                    {dataBeranda.nama_kepala_sekolah}
                                </p>
                                <p
                                    className={`font-body text-xs ${
                                        isMobilePreview ? '' : 'sm:text-sm'
                                    } text-[#525252]`}
                                >
                                    Kepala Sekolah SMK PGRI Gumelar
                                </p>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* 1. PROGRAM KEAHLIAN */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-[#F8FAFC] border-t border-stroke-card`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={750} className="text-center max-w-3xl mx-auto space-y-3">
                        <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                            Program Keahlian
                        </span>
                        <h2
                            className={`font-heading text-2xl ${
                                isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                            } font-extrabold text-[#1f1f1f] tracking-tight`}
                        >
                            <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                {renderHighlightedTitle(
                                    'Temukan {Minat} dan Kembangkan {Keahlianmu}',
                                    ['Minat', 'Keahlianmu']
                                )}
                            </SplitTextReveal>
                        </h2>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-[#525252] max-w-2xl mx-auto leading-relaxed`}
                        >
                            SMK PGRI Gumelar menghadirkan pembelajaran kejuruan yang berfokus pada pengembangan
                            pengetahuan dan keterampilan sesuai bidang keahlian.
                        </p>
                    </ScrollReveal>

                    {jurusan.length === 0 ? (
                        <div className="mt-12 rounded-2xl border border-dashed border-stroke-card bg-white p-8 text-center text-sm text-[#525252]">
                            Data program keahlian belum tersedia.
                        </div>
                    ) : (
                        <div className={`${isMobilePreview ? 'mt-10 space-y-14' : 'mt-12 lg:mt-16 space-y-20'}`}>
                            {jurusan.map((item, index) => {
                                const poinList = parseArrayJson(item.poin_kompetensi);
                                const namaTampil =
                                    item.nama_program_keahlian?.replace(/\s*\([A-Z0-9]+\)$/i, '') ||
                                    item.nama_program_keahlian;

                                return (
                                    <div
                                        key={item.id || index}
                                        className={`flex flex-col ${
                                            isMobilePreview ? 'gap-8' : 'lg:flex-row items-stretch gap-8 lg:gap-12 xl:gap-20'
                                        }`}
                                    >
                                        <ScrollReveal
                                            variant="curtain-up"
                                            duration={850}
                                            delay={index * 60}
                                            className={`w-full ${
                                                isMobilePreview ? '' : 'lg:w-[480px] xl:w-[500px]'
                                            } shrink-0`}
                                        >
                                            <div
                                                className={`relative w-full aspect-[500/561] ${
                                                    isMobilePreview ? '' : 'lg:aspect-auto lg:h-[561px]'
                                                } rounded-[32px] overflow-hidden shadow-sm group bg-[#EEF2FF]`}
                                            >
                                                <ParallaxBox speed={isMobilePreview ? 0 : 0.07} className="w-full h-full">
                                                    <img
                                                        src={
                                                            item.foto_jurusan ||
                                                            'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80'
                                                        }
                                                        alt={item.nama_program_keahlian}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover object-center transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src =
                                                                'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80';
                                                        }}
                                                    />
                                                </ParallaxBox>
                                            </div>
                                        </ScrollReveal>

                                        <ScrollReveal
                                            variant="fade-left"
                                            delay={120 + index * 60}
                                            duration={750}
                                            className={`flex-1 flex flex-col justify-between gap-6 ${
                                                isMobilePreview ? '' : 'lg:gap-0 lg:min-h-[561px]'
                                            } py-0`}
                                        >
                                            <div>
                                                <h3
                                                    className={`text-2xl ${
                                                        isMobilePreview ? '' : 'sm:text-3xl lg:text-[28px]'
                                                    } font-bold text-[#252525] font-heading leading-tight`}
                                                >
                                                    {namaTampil}
                                                </h3>
                                                {item.deskripsi_jurusan && (
                                                    <p
                                                        className={`text-sm ${
                                                            isMobilePreview ? '' : 'sm:text-[15px]'
                                                        } text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body`}
                                                    >
                                                        {item.deskripsi_jurusan}
                                                    </p>
                                                )}
                                            </div>

                                            {poinList.length > 0 && (
                                                <div className="space-y-4 pt-1">
                                                    {poinList.map((poin, pIdx) => {
                                                        const judulPoin =
                                                            typeof poin === 'object' ? poin.judul || poin.nama : poin;
                                                        const deskPoin =
                                                            typeof poin === 'object' ? poin.deskripsi : null;

                                                        return (
                                                            <ScrollReveal
                                                                key={pIdx}
                                                                variant="fade-left"
                                                                distance={20}
                                                                duration={650}
                                                                delay={140 + pIdx * 90}
                                                                className="flex items-start gap-4"
                                                            >
                                                                <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center shrink-0 mt-0.5 font-heading font-bold text-sm tracking-tight">
                                                                    {String(pIdx + 1).padStart(2, '0')}
                                                                </div>
                                                                <div className="text-sm">
                                                                    <h4
                                                                        className={`font-bold text-[#252525] font-heading text-sm ${
                                                                            isMobilePreview ? '' : 'sm:text-base'
                                                                        } leading-tight`}
                                                                    >
                                                                        {judulPoin}
                                                                    </h4>
                                                                    {deskPoin && (
                                                                        <p
                                                                            className={`text-[rgba(37,37,37,0.7)] text-xs ${
                                                                                isMobilePreview ? '' : 'sm:text-[13px]'
                                                                            } mt-1 leading-relaxed font-body`}
                                                                        >
                                                                            {deskPoin}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </ScrollReveal>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {item.prospek_karier && (
                                                <div className="pt-1">
                                                    <h4
                                                        className={`font-bold text-[#252525] text-sm ${
                                                            isMobilePreview ? '' : 'sm:text-base'
                                                        } font-heading`}
                                                    >
                                                        Prospek Karier:
                                                    </h4>
                                                    <p
                                                        className={`text-xs ${
                                                            isMobilePreview ? '' : 'sm:text-[13px]'
                                                        } text-[rgba(37,37,37,0.7)] mt-1 leading-relaxed font-body`}
                                                    >
                                                        {item.prospek_karier}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="pt-2">
                                                <MagneticWrap>
                                                    <Link
                                                        href="/jurusan"
                                                        onClick={preventNavInPreview}
                                                        className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white text-sm font-semibold shadow-md shadow-[#4F6DF5]/20 hover:shadow-lg transition-all"
                                                    >
                                                        <span>Pelajari Lebih Lanjut</span>
                                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                            <IconArrowRight size={15} stroke={2.4} />
                                                        </span>
                                                    </Link>
                                                </MagneticWrap>
                                            </div>
                                        </ScrollReveal>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* 2. KARYA SISWA */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-white border-t border-stroke-card`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={750} className="text-center max-w-2xl mx-auto space-y-3">
                        <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                            Karya Siswa
                        </span>
                        <h2
                            className={`font-heading text-2xl ${
                                isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                            } font-extrabold text-[#1f1f1f] tracking-tight`}
                        >
                            <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                {renderHighlightedTitle('Eksplorasi {Karya} dan Kreativitas', ['Karya'])}
                            </SplitTextReveal>
                        </h2>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-[#525252] leading-relaxed`}
                        >
                            Lihat berbagai kegiatan praktik dan karya siswa SMK PGRI Gumelar dalam mengembangkan
                            keterampilan, kreativitas, dan pengalaman di bidang otomotif.
                        </p>
                        <div className="pt-2">
                            <MagneticWrap>
                                <Link
                                    href="/karya"
                                    onClick={preventNavInPreview}
                                    className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full border border-[#4F6DF5]/50 hover:border-[#4F6DF5] bg-white hover:bg-[#EEF2FF]/60 text-[#4F6DF5] font-body text-sm font-medium transition-all shadow-xs"
                                >
                                    <span>Lihat Semua Karya</span>
                                    <span className="w-7 h-7 rounded-full bg-[#4F6DF5] text-white flex items-center justify-center shrink-0">
                                        <IconArrowRight size={15} stroke={2.4} />
                                    </span>
                                </Link>
                            </MagneticWrap>
                        </div>
                    </ScrollReveal>

                    {karya_terbaru.length === 0 ? (
                        <div className="mt-10 rounded-2xl border border-dashed border-stroke-card bg-[#F8FAFC] p-8 text-center text-sm text-[#525252]">
                            Belum ada karya siswa yang dipublikasikan.
                        </div>
                    ) : (
                        <div
                            className={`mt-10 ${
                                isMobilePreview ? 'pb-4 grid-cols-1 gap-6' : 'lg:mt-14 pb-4 lg:pb-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7'
                            } grid items-start`}
                        >
                            {karya_terbaru.slice(0, 4).map((item, idx) => {
                                const kategoriNama = item.kategori_karya?.nama_kategori || 'Karya Siswa';
                                const fallbackImg = FALLBACK_KARYA_IMAGES[idx % FALLBACK_KARYA_IMAGES.length];
                                const staggerClass = isMobilePreview
                                    ? ''
                                    : idx % 2 === 0
                                      ? 'lg:translate-y-8'
                                      : 'lg:translate-y-0';

                                return (
                                    <div key={item.id || idx} className={staggerClass}>
                                        <ScrollParallaxColumn speed={isMobilePreview ? 0 : idx % 2 === 0 ? 12 : -12}>
                                        <ScrollReveal variant="tilt-up" duration={750} delay={idx * 95}>
                                            <TiltCard>
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewKarya(item)}
                                                    className="relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.38)] group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4F6DF5]/50"
                                                >
                                        <img
                                            src={item.foto_karya || fallbackImg}
                                            alt={item.judul_karya}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = fallbackImg;
                                            }}
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                                        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end">
                                            <span className="font-badge inline-block w-fit px-3.5 py-1 rounded-full text-xs font-medium bg-slate-950/75 text-[#93C5FD] border border-[#4F6DF5]/80">
                                                {kategoriNama}
                                            </span>

                                            <h3
                                                className={`mt-3 text-base ${
                                                    isMobilePreview ? '' : 'sm:text-lg'
                                                } font-bold text-white font-heading leading-snug line-clamp-2`}
                                            >
                                                {item.judul_karya}
                                            </h3>

                                            {item.deskripsi_karya && (
                                                <div className="grid grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 transition-[grid-template-rows,opacity] duration-300 ease-out">
                                                    <div className="overflow-hidden">
                                                        <p
                                                            className={`pt-2 text-xs ${
                                                                isMobilePreview ? '' : 'sm:text-[13px]'
                                                            } text-white/85 leading-relaxed font-body line-clamp-4`}
                                                        >
                                                            {item.deskripsi_karya}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                                </button>
                                            </TiltCard>
                                        </ScrollReveal>
                                        </ScrollParallaxColumn>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* 3. EKSTRAKURIKULER */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-[#F8FAFC] border-t border-stroke-card`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={750} className="text-center max-w-2xl mx-auto space-y-3">
                        <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                            Ekstrakurikuler
                        </span>
                        <h2
                            className={`font-heading text-2xl ${
                                isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                            } font-extrabold text-[#1f1f1f] tracking-tight leading-tight max-w-xl mx-auto`}
                        >
                            <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                {renderHighlightedTitle(
                                    'Tempat Siswa {Menyalurkan Bakat} dan Membangun Karakter',
                                    ['Menyalurkan Bakat']
                                )}
                            </SplitTextReveal>
                        </h2>
                        <div className="pt-2">
                            <MagneticWrap>
                                <Link
                                    href="/ekstrakurikuler"
                                    onClick={preventNavInPreview}
                                    className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full border border-[#4F6DF5]/50 hover:border-[#4F6DF5] bg-white hover:bg-[#EEF2FF]/60 text-[#4F6DF5] font-body text-sm font-medium transition-all shadow-xs"
                                >
                                    <span>Lihat Semua Ekskul</span>
                                    <span className="w-7 h-7 rounded-full bg-[#4F6DF5] text-white flex items-center justify-center shrink-0">
                                        <IconArrowRight size={15} stroke={2.4} />
                                    </span>
                                </Link>
                            </MagneticWrap>
                        </div>
                    </ScrollReveal>

                    {ekstrakurikuler.length === 0 ? (
                        <div className="mt-10 rounded-2xl border border-dashed border-stroke-card bg-white p-8 text-center text-sm text-[#525252]">
                            Belum ada data ekstrakurikuler yang aktif.
                        </div>
                    ) : (
                        <div
                            className={`mt-10 ${
                                isMobilePreview ? 'pb-4 grid-cols-1 gap-6' : 'lg:mt-14 pb-4 lg:pb-10 grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8'
                            } grid items-start`}
                        >
                            {ekstrakurikuler.slice(0, 3).map((item, idx) => {
                                const kategoriLabel =
                                    item.kategori_kesiswaan?.nama_kategori ||
                                    item.kategori ||
                                    'Ekstrakurikuler';
                                const fallbackImg = FALLBACK_EKSKUL_IMAGES[idx % FALLBACK_EKSKUL_IMAGES.length];
                                const podiumClass = isMobilePreview
                                    ? ''
                                    : idx === 1
                                      ? 'md:translate-y-0'
                                      : 'md:translate-y-8';

                                return (
                                    <div key={item.id || idx} className={podiumClass}>
                                        <ScrollParallaxColumn speed={isMobilePreview ? 0 : idx === 1 ? -12 : 10}>
                                        <ScrollReveal variant="tilt-up" duration={800} delay={idx * 110}>
                                            <TiltCard>
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewEkskul(item)}
                                                    className="relative aspect-[4/5] w-full rounded-3xl overflow-hidden bg-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.38)] group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4F6DF5]/50"
                                                >
                                        <img
                                            src={item.foto_sampul || fallbackImg}
                                            alt={item.nama_kegiatan}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = fallbackImg;
                                            }}
                                        />

                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                                        <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end">
                                            <span className="font-badge inline-block w-fit px-3.5 py-1 rounded-full text-xs font-medium bg-slate-950/75 text-[#93C5FD] border border-[#4F6DF5]/80">
                                                {kategoriLabel}
                                            </span>

                                            <h3
                                                className={`mt-3 text-base ${
                                                    isMobilePreview ? '' : 'sm:text-lg'
                                                } font-bold text-white font-heading leading-snug line-clamp-2`}
                                            >
                                                {item.nama_kegiatan}
                                            </h3>

                                            {item.deskripsi && (
                                                <div className="grid grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 transition-[grid-template-rows,opacity] duration-300 ease-out">
                                                    <div className="overflow-hidden">
                                                        <p
                                                            className={`pt-2 text-xs ${
                                                                isMobilePreview ? '' : 'sm:text-[13px]'
                                                            } text-white/85 leading-relaxed font-body line-clamp-3`}
                                                        >
                                                            {item.deskripsi}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                                </button>
                                            </TiltCard>
                                        </ScrollReveal>
                                        </ScrollParallaxColumn>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* 4. BERITA TERBARU */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-white border-t border-stroke-card`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={750}>
                        <div
                            className={`flex flex-col ${
                                isMobilePreview ? 'gap-4' : 'md:flex-row md:items-start justify-between gap-6'
                            }`}
                        >
                            <div className="space-y-2">
                                <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                    Berita Sekolah
                                </span>
                                <h2
                                    className={`font-heading text-2xl ${
                                        isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                                    } font-extrabold text-[#1f1f1f] tracking-tight leading-tight`}
                                >
                                    <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                        {renderHighlightedTitle('Informasi {Terbaru}', ['Terbaru'])}
                                        <br />
                                        dari SMK PGRI Gumelar
                                    </SplitTextReveal>
                                </h2>
                            </div>
                            <p
                                className={`font-body text-sm ${
                                    isMobilePreview ? '' : 'sm:text-base md:max-w-md md:pt-5'
                                } text-[#525252] leading-relaxed`}
                            >
                                Ikuti berbagai informasi, kegiatan, dan pengumuman terbaru seputar SMK PGRI
                                Gumelar melalui halaman ini.
                            </p>
                        </div>

                        <div className="mt-7 flex justify-center">
                            <MagneticWrap>
                                <Link
                                    href="/berita"
                                    onClick={preventNavInPreview}
                                    className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full border border-[#4F6DF5]/50 hover:border-[#4F6DF5] bg-white hover:bg-[#EEF2FF]/60 text-[#4F6DF5] font-body text-sm font-medium transition-all shadow-xs"
                                >
                                    <span>Lihat Semua Berita</span>
                                    <span className="w-7 h-7 rounded-full bg-[#4F6DF5] text-white flex items-center justify-center shrink-0">
                                        <IconArrowRight size={15} stroke={2.4} />
                                    </span>
                                </Link>
                            </MagneticWrap>
                        </div>
                    </ScrollReveal>

                    {berita_terbaru.length === 0 ? (
                        <div className="mt-10 rounded-2xl border border-dashed border-stroke-card bg-[#F8FAFC] p-8 text-center text-sm text-[#525252]">
                            Belum ada berita atau pengumuman yang dipublikasikan.
                        </div>
                    ) : (
                        <div
                            className={`mt-10 grid grid-cols-1 ${
                                isMobilePreview ? 'gap-5' : 'lg:grid-cols-12 gap-5 lg:gap-6'
                            } items-stretch`}
                        >
                            {/* Kolom Kiri: 1 Kartu Berita Utama */}
                            {(() => {
                                const featured = berita_terbaru[0];
                                const kategori = featured.kategori_berita?.nama_kategori || 'Berita';
                                const tanggalTampil = formatTanggalIndo(featured.tanggal_publikasi);
                                return (
                                    <ScrollReveal
                                        variant="curtain-up"
                                        duration={850}
                                        delay={60}
                                        className={
                                            isMobilePreview
                                                ? ''
                                                : berita_terbaru.length > 1
                                                  ? 'lg:col-span-6'
                                                  : 'lg:col-span-12'
                                        }
                                    >
                                        <SpotlightCard className="h-full rounded-2xl">
                                            <Link
                                                href={`/berita/${featured.slug_berita || featured.id}`}
                                                onClick={preventNavInPreview}
                                                className="group h-full bg-white rounded-2xl overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200"
                                            >
                                            <div
                                                className={`h-52 ${
                                                    isMobilePreview ? '' : 'sm:h-56 lg:h-60'
                                                } rounded-t-2xl rounded-b-none bg-[#F8FAFC] overflow-hidden shrink-0`}
                                            >
                                                <img
                                                    src={featured.gambar_sampul_berita || FALLBACK_BERITA_IMAGE}
                                                    alt={featured.judul_berita}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = FALLBACK_BERITA_IMAGE;
                                                    }}
                                                />
                                            </div>
                                            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                                                <div className="space-y-2.5">
                                                    <div className="flex items-center justify-between gap-3">
                                                        <span className="font-badge inline-block px-3 py-0.5 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                                                            {kategori}
                                                        </span>
                                                        {tanggalTampil && (
                                                            <span className="flex items-center gap-1.5 text-xs text-[#525252]">
                                                                <IconCalendar size={14} className="text-[#94A3B8]" />
                                                                <span>{tanggalTampil}</span>
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3
                                                        className={`font-heading text-base ${
                                                            isMobilePreview ? '' : 'sm:text-lg'
                                                        } font-bold text-[#1f1f1f] group-hover:text-[#4F6DF5] transition-colors leading-snug line-clamp-2`}
                                                    >
                                                        {featured.judul_berita}
                                                    </h3>

                                                    {featured.isi_konten_berita && (
                                                        <p
                                                            className={`font-body text-xs ${
                                                                isMobilePreview ? '' : 'sm:text-sm'
                                                            } text-[#525252] line-clamp-2 leading-relaxed`}
                                                        >
                                                            {stripHtmlText(featured.isi_konten_berita)}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 pt-1 text-xs font-medium text-[#525252]">
                                                    <span className="w-5 h-5 rounded-full bg-[#1f1f1f] text-white flex items-center justify-center shrink-0">
                                                        <IconUser size={12} />
                                                    </span>
                                                    <span>Admin Sekolah</span>
                                                </div>
                                            </div>
                                            </Link>
                                        </SpotlightCard>
                                    </ScrollReveal>
                                );
                            })()}

                            {/* Kolom Kanan: 2 Kartu Berita Horizontal */}
                            {berita_terbaru.length > 1 && (
                                <div className={`${isMobilePreview ? '' : 'lg:col-span-6'} grid grid-cols-1 gap-5`}>
                                    {berita_terbaru.slice(1, 3).map((item, idx) => {
                                        const kategori = item.kategori_berita?.nama_kategori || 'Berita';
                                        const tanggalTampil = formatTanggalIndo(item.tanggal_publikasi);
                                        return (
                                            <ScrollReveal key={item.id} variant="fade-left" distance={28} duration={750} delay={150 + idx * 110}>
                                                <SpotlightCard className="h-full rounded-2xl">
                                                    <Link
                                                        href={`/berita/${item.slug_berita || item.id}`}
                                                        onClick={preventNavInPreview}
                                                        className={`group h-full bg-white rounded-2xl overflow-hidden grid grid-cols-1 ${
                                                            isMobilePreview ? '' : 'sm:grid-cols-12'
                                                        } hover:shadow-md transition-shadow duration-200`}
                                                    >
                                                <div
                                                    className={`${
                                                        isMobilePreview
                                                            ? 'h-44 rounded-t-2xl rounded-b-none'
                                                            : 'sm:col-span-5 h-44 sm:h-full rounded-t-2xl rounded-b-none sm:rounded-l-2xl sm:rounded-r-none'
                                                    } bg-[#F8FAFC] overflow-hidden`}
                                                >
                                                    <img
                                                        src={item.gambar_sampul_berita || FALLBACK_BERITA_IMAGE}
                                                        alt={item.judul_berita}
                                                        loading="lazy"
                                                        decoding="async"
                                                        className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = FALLBACK_BERITA_IMAGE;
                                                        }}
                                                    />
                                                </div>
                                                <div
                                                    className={`${
                                                        isMobilePreview ? 'p-4' : 'sm:col-span-7 p-4 sm:p-5'
                                                    } flex flex-col justify-center gap-2.5`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="font-badge inline-block px-3 py-0.5 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                                                            {kategori}
                                                        </span>
                                                        {tanggalTampil && (
                                                            <span className="flex items-center gap-1.5 text-xs text-[#525252]">
                                                                <IconCalendar size={14} className="text-[#94A3B8]" />
                                                                <span>{tanggalTampil}</span>
                                                            </span>
                                                        )}
                                                    </div>

                                                    <h3
                                                        className={`font-heading text-sm ${
                                                            isMobilePreview ? '' : 'sm:text-base'
                                                        } font-bold text-[#1f1f1f] group-hover:text-[#4F6DF5] transition-colors leading-snug line-clamp-2`}
                                                    >
                                                        {item.judul_berita}
                                                    </h3>

                                                    {item.isi_konten_berita && (
                                                        <p className="font-body text-xs text-[#525252] line-clamp-2 leading-relaxed">
                                                            {stripHtmlText(item.isi_konten_berita)}
                                                        </p>
                                                    )}

                                                    <div className="flex items-center gap-2 pt-0.5 text-xs font-medium text-[#525252]">
                                                        <span className="w-5 h-5 rounded-full bg-[#1f1f1f] text-white flex items-center justify-center shrink-0">
                                                            <IconUser size={12} />
                                                        </span>
                                                        <span>Admin Sekolah</span>
                                                    </div>
                                                    </div>
                                                    </Link>
                                                </SpotlightCard>
                                            </ScrollReveal>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* 5. MITRA DUDI */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-[#F8FAFC] border-t border-stroke-card overflow-hidden`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={700} className="text-center max-w-2xl mx-auto">
                        <span
                            className={`font-badge inline-block text-xs ${
                                isMobilePreview ? '' : 'sm:text-sm'
                            } font-medium text-[#4F6DF5]`}
                        >
                            Mitra Industri
                        </span>
                    </ScrollReveal>

                    {mitra_dudi.length === 0 && (
                        <div className="mt-8 rounded-2xl border border-dashed border-stroke-card bg-white p-8 text-center text-sm text-[#525252]">
                            Belum ada data mitra industri (DUDI).
                        </div>
                    )}
                </div>

                {mitra_dudi.length > 0 &&
                    (() => {
                        const splitIndex = Math.ceil(mitra_dudi.length / 2);
                        const row1 =
                            mitra_dudi.length === 1 ? mitra_dudi : mitra_dudi.slice(0, splitIndex);
                        const row2 =
                            mitra_dudi.length === 1 ? mitra_dudi : mitra_dudi.slice(splitIndex);

                        return (
                            <ScrollReveal variant="blur-up" delay={100} duration={800} className={`${isMobilePreview ? 'mt-8' : 'mt-10 lg:mt-12'} relative group/marquee`}>
                                <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 xl:w-44 bg-gradient-to-r from-[#F8FAFC] via-[#F8FAFC]/85 to-transparent z-10" />
                                <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 xl:w-44 bg-gradient-to-l from-[#F8FAFC] via-[#F8FAFC]/85 to-transparent z-10" />

                                <div className="space-y-8 sm:space-y-10">
                                    <MitraLogoRow items={row1} direction="left" />
                                    <MitraLogoRow items={row2} direction="right" />
                                </div>
                            </ScrollReveal>
                        );
                    })()}
            </section>

            {/* 6. TESTIMONI ALUMNI */}
            <section
                className={`${
                    isMobilePreview ? 'py-14' : 'py-16 lg:py-24'
                } bg-white border-t border-stroke-card overflow-hidden`}
            >
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal variant="clip-up" duration={750} className="text-center max-w-2xl mx-auto space-y-3">
                        <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                            Suara Alumni
                        </span>
                        <h2
                            className={`font-heading text-2xl ${
                                isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                            } font-extrabold text-[#1f1f1f] tracking-tight`}
                        >
                            <SplitTextReveal baseDelay={40} stagger={42} duration={700}>
                                {renderHighlightedTitle(
                                    '{Pengalaman} Mereka, {Inspirasi} untuk Kita',
                                    ['Pengalaman', 'Inspirasi']
                                )}
                            </SplitTextReveal>
                        </h2>
                        <p
                            className={`font-body text-sm ${
                                isMobilePreview ? '' : 'sm:text-base'
                            } text-[#525252] leading-relaxed`}
                        >
                            Simak pengalaman alumni SMK PGRI Gumelar setelah lulus dan bagaimana pembelajaran di
                            sekolah menjadi bekal untuk melangkah ke masa depan.
                        </p>
                    </ScrollReveal>

                    {totalTestimoni === 0 && (
                        <div className="mt-10 rounded-2xl border border-dashed border-stroke-card bg-[#F8FAFC] p-8 text-center text-sm text-[#525252]">
                            Belum ada testimoni alumni yang ditampilkan di beranda.
                        </div>
                    )}
                </div>

                {totalTestimoni > 0 && (
                    <ScrollReveal variant="blur-up" delay={120} duration={800}>
                    <div
                        className="mt-6 lg:mt-8 outline-none"
                        tabIndex={0}
                        onMouseEnter={() => setTestimoniPaused(true)}
                        onMouseLeave={() => setTestimoniPaused(false)}
                        onFocusCapture={() => setTestimoniPaused(true)}
                        onBlurCapture={() => setTestimoniPaused(false)}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowLeft') {
                                event.preventDefault();
                                handlePrevTestimoni();
                            } else if (event.key === 'ArrowRight') {
                                event.preventDefault();
                                handleNextTestimoni();
                            }
                        }}
                    >
                        <div
                            onPointerDown={handleTestimoniPointerDown}
                            onPointerMove={handleTestimoniPointerMove}
                            onPointerUp={handleTestimoniPointerEnd}
                            onPointerCancel={handleTestimoniPointerEnd}
                            className={`relative w-full py-10 ${isMobilePreview ? '' : 'sm:py-12'} touch-pan-y select-none ${
                                totalTestimoni > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                            }`}
                        >
                            {!isMobilePreview && (
                                <>
                                    <div className="hidden lg:block pointer-events-none absolute inset-y-0 left-0 w-28 xl:w-48 bg-gradient-to-r from-white via-white/85 to-transparent z-20" />
                                    <div className="hidden lg:block pointer-events-none absolute inset-y-0 right-0 w-28 xl:w-48 bg-gradient-to-l from-white via-white/85 to-transparent z-20" />
                                </>
                            )}

                            <div
                                style={
                                    dragOffsetX
                                        ? { transform: `translate3d(${dragOffsetX}px, 0, 0)` }
                                        : undefined
                                }
                                className={
                                    dragOffsetX
                                        ? ''
                                        : 'transition-transform duration-200 ease-out'
                                }
                            >
                                <div
                                    key={safeTestimoniIdx}
                                    className={`flex items-center justify-center ${
                                        isMobilePreview ? 'px-4' : 'gap-8 lg:gap-12 px-4 sm:px-6 lg:px-0'
                                    } ${
                                        testimoniDir === 'next'
                                            ? 'animate-testimoni-next'
                                            : testimoniDir === 'prev'
                                              ? 'animate-testimoni-prev'
                                              : ''
                                    }`}
                                >
                                    {!isMobilePreview && (
                                        <div className="hidden lg:block w-[460px] shrink-0 translate-y-6">
                                            <TestimoniQuoteCard
                                                alumni={
                                                    testimoni_alumni[
                                                        (safeTestimoniIdx - 1 + totalTestimoni) % totalTestimoni
                                                    ]
                                                }
                                                onClick={() => {
                                                    if (dragMovedRef.current) return;
                                                    handlePrevTestimoni();
                                                }}
                                                variant="left"
                                            />
                                        </div>
                                    )}

                                    <div
                                        className={`w-full max-w-[560px] shrink-0 relative z-10 ${
                                            isMobilePreview ? '' : 'lg:-translate-y-4'
                                        }`}
                                    >
                                        <TestimoniQuoteCard
                                            alumni={testimoni_alumni[safeTestimoniIdx]}
                                            featured
                                            isMobilePreview={isMobilePreview}
                                            onClick={() => {
                                                if (dragMovedRef.current) return;
                                                setPreviewTestimoni(testimoni_alumni[safeTestimoniIdx]);
                                            }}
                                            variant="center"
                                        />
                                    </div>

                                    {!isMobilePreview && (
                                        <div className="hidden lg:block w-[460px] shrink-0 translate-y-6">
                                            <TestimoniQuoteCard
                                                alumni={
                                                    testimoni_alumni[(safeTestimoniIdx + 1) % totalTestimoni]
                                                }
                                                onClick={() => {
                                                    if (dragMovedRef.current) return;
                                                    handleNextTestimoni();
                                                }}
                                                variant="right"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 flex items-center justify-center gap-4">
                            <button
                                type="button"
                                onClick={handlePrevTestimoni}
                                disabled={totalTestimoni <= 1}
                                aria-label="Testimoni sebelumnya"
                                className="w-10 h-10 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-xs disabled:opacity-60 disabled:cursor-default disabled:hover:bg-[#EEF2FF] disabled:hover:text-[#4F6DF5] disabled:active:scale-100"
                            >
                                <IconArrowLeft size={18} stroke={2.2} />
                            </button>

                            {totalTestimoni > 1 && (
                                <div
                                    className="flex items-center gap-1.5"
                                    role="tablist"
                                    aria-label="Pilih testimoni alumni"
                                >
                                    {testimoni_alumni.map((item, idx) => {
                                        const isActive = idx === safeTestimoniIdx;
                                        return (
                                            <button
                                                key={item.id || idx}
                                                type="button"
                                                role="tab"
                                                aria-selected={isActive}
                                                aria-label={`Testimoni ${idx + 1}: ${item.nama_lengkap_alumni}`}
                                                onClick={() =>
                                                    goToTestimoni(
                                                        idx,
                                                        idx >= safeTestimoniIdx ? 'next' : 'prev'
                                                    )
                                                }
                                                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                                                    isActive
                                                        ? 'w-6 bg-[#4F6DF5]'
                                                        : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                                                }`}
                                            />
                                        );
                                    })}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleNextTestimoni}
                                disabled={totalTestimoni <= 1}
                                aria-label="Testimoni berikutnya"
                                className="w-10 h-10 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-xs disabled:opacity-60 disabled:cursor-default disabled:hover:bg-[#EEF2FF] disabled:hover:text-[#4F6DF5] disabled:active:scale-100"
                            >
                                <IconArrowRight size={18} stroke={2.2} />
                            </button>
                        </div>
                    </div>
                    </ScrollReveal>
                )}
            </section>

            {/* BANNER PENUTUP / CTA */}
            <section className={`${isMobilePreview ? 'py-10' : 'py-12 lg:py-20'} bg-white`}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    <ScrollReveal
                        variant="curtain-expand"
                        duration={900}
                        className={`relative rounded-3xl overflow-hidden shadow-2xl min-h-[320px] ${
                            isMobilePreview ? '' : 'sm:min-h-[380px]'
                        } flex items-center justify-center bg-pub-dark text-white`}
                    >
                        {dataBeranda.gambar_banner_bawah && !bannerImgFailed ? (
                            <ParallaxBox speed={isMobilePreview ? 0 : 0.14} className="absolute inset-0 pointer-events-none">
                                <img
                                    src={dataBeranda.gambar_banner_bawah}
                                    alt={dataBeranda.judul_banner_bawah || 'Banner Penutup'}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                    onError={() => setBannerImgFailed(true)}
                                />
                            </ParallaxBox>
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-brand-800 to-slate-950" />
                        )}

                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_52%,rgba(15,23,42,0.58)_0%,rgba(15,23,42,0.22)_58%,transparent_90%)] pointer-events-none" />

                        <div
                            className={`relative z-10 max-w-3xl mx-auto px-6 ${
                                isMobilePreview ? '' : 'sm:px-10'
                            } py-14 text-center space-y-5`}
                        >
                            <h2
                                className={`font-heading text-2xl ${
                                    isMobilePreview ? '' : 'sm:text-3xl lg:text-4xl'
                                } font-extrabold tracking-tight leading-tight text-white drop-shadow-xs`}
                            >
                                <SplitTextReveal baseDelay={40} stagger={45} duration={750}>
                                    {renderHighlightedTitle(dataBeranda.judul_banner_bawah || '', ['Cerah'])}
                                </SplitTextReveal>
                            </h2>

                            <p
                                className={`font-body text-sm ${
                                    isMobilePreview ? '' : 'sm:text-base'
                                } text-white/95 max-w-2xl mx-auto leading-relaxed`}
                            >
                                {dataBeranda.subjudul_banner_bawah}
                            </p>

                            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                                <MagneticWrap>
                                    <Link
                                        href="/spmb/daftar"
                                        onClick={preventNavInPreview}
                                        className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-medium shadow-lg shadow-[#4F6DF5]/30 transition-all"
                                    >
                                        <span>Daftar Sekarang</span>
                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                            <IconArrowRight size={15} stroke={2.4} />
                                        </span>
                                    </Link>
                                </MagneticWrap>

                                <Link
                                    href="/spmb#cek"
                                    onClick={preventNavInPreview}
                                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-[#4F6DF5] bg-slate-950/30 hover:bg-white/10 text-[#4F6DF5] hover:text-white font-body text-sm font-medium backdrop-blur-xs transition-colors"
                                >
                                    Cek Pendaftaran
                                </Link>
                            </div>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* MODAL DETAIL KARYA SISWA */}
            {previewKarya &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewKarya(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="beranda-karya-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-2xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden shrink-0">
                                <img
                                    src={previewKarya.foto_karya || FALLBACK_KARYA_IMAGES[0]}
                                    alt={previewKarya.judul_karya}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = FALLBACK_KARYA_IMAGES[0];
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setPreviewKarya(null)}
                                    aria-label="Tutup detail karya"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white backdrop-blur-xs flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>
                            <div className="p-6 sm:p-8 overflow-y-auto space-y-4">
                                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F6DF5] border border-blue-100">
                                    {previewKarya.kategori_karya?.nama_kategori || 'Karya Siswa'}
                                </span>
                                <h3
                                    id="beranda-karya-detail-title"
                                    className="text-xl sm:text-2xl font-bold text-[#1f1f1f] font-heading leading-snug"
                                >
                                    {previewKarya.judul_karya}
                                </h3>
                                {previewKarya.deskripsi_karya && (
                                    <p className="text-xs sm:text-sm text-[#525252] leading-relaxed font-body whitespace-pre-line">
                                        {previewKarya.deskripsi_karya}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* MODAL DETAIL EKSTRAKURIKULER */}
            {previewEkskul &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewEkskul(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="beranda-ekskul-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-2xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden shrink-0">
                                <img
                                    src={previewEkskul.foto_sampul || FALLBACK_EKSKUL_IMAGES[0]}
                                    alt={previewEkskul.nama_kegiatan}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = FALLBACK_EKSKUL_IMAGES[0];
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setPreviewEkskul(null)}
                                    aria-label="Tutup detail ekstrakurikuler"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white backdrop-blur-xs flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            <div className="p-6 sm:p-8 overflow-y-auto space-y-4">
                                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F6DF5] border border-blue-100">
                                    {previewEkskul.kategori_kesiswaan?.nama_kategori ||
                                        previewEkskul.kategori ||
                                        'Ekstrakurikuler'}
                                </span>
                                <h3
                                    id="beranda-ekskul-detail-title"
                                    className="text-xl sm:text-2xl font-bold text-[#1f1f1f] font-heading leading-snug"
                                >
                                    {previewEkskul.nama_kegiatan}
                                </h3>
                                {previewEkskul.deskripsi && (
                                    <p className="text-xs sm:text-sm text-[#525252] leading-relaxed font-body whitespace-pre-line">
                                        {previewEkskul.deskripsi}
                                    </p>
                                )}
                                {previewEkskul.jadwal_lokasi && (
                                    <div className="pt-2">
                                        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-[#252525]">
                                            <IconClock
                                                size={16}
                                                className="text-[#4F6DF5] shrink-0 mt-0.5"
                                            />
                                            <div>
                                                <span className="font-semibold block text-[11px] text-slate-500 uppercase tracking-wider">
                                                    Jadwal &amp; Lokasi:
                                                </span>
                                                <span className="font-medium">
                                                    {previewEkskul.jadwal_lokasi}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* MODAL DETAIL TESTIMONI ALUMNI */}
            {previewTestimoni &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewTestimoni(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="beranda-testimoni-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 flex flex-col gap-5 max-h-[90vh]"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-14 h-14 rounded-full bg-[#EEF2FF] text-[#4F6DF5] overflow-hidden flex items-center justify-center shrink-0">
                                        {previewTestimoni.foto_profil_alumni ? (
                                            <img
                                                src={previewTestimoni.foto_profil_alumni}
                                                alt={previewTestimoni.nama_lengkap_alumni}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <IconUser size={24} />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <span className="font-badge inline-block text-[11px] font-semibold text-[#4F6DF5]">
                                            Suara Alumni
                                        </span>
                                        <h3
                                            id="beranda-testimoni-detail-title"
                                            className="font-heading text-lg sm:text-xl font-bold text-[#1f1f1f] truncate"
                                        >
                                            {previewTestimoni.nama_lengkap_alumni}
                                        </h3>
                                        <p className="font-body text-xs sm:text-sm text-[#64748B]">
                                            {getAlumniMetaLine(previewTestimoni)}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setPreviewTestimoni(null)}
                                    aria-label="Tutup detail testimoni"
                                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition shrink-0 cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            <div className="overflow-y-auto pr-1">
                                <p className="font-body italic text-sm sm:text-base text-[#1E293B] leading-relaxed whitespace-pre-line">
                                    <span className="font-number not-italic">“</span>
                                    {previewTestimoni.isi_testimoni_alumni}
                                    <span className="font-number not-italic">”</span>
                                </p>
                            </div>

                            {totalTestimoni > 1 && (
                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                    <span className="font-body text-xs text-[#64748B]">
                                        {safeTestimoniIdx + 1} dari {totalTestimoni} testimoni
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const nextIdx =
                                                    (safeTestimoniIdx - 1 + totalTestimoni) % totalTestimoni;
                                                goToTestimoni(nextIdx, 'prev');
                                                setPreviewTestimoni(testimoni_alumni[nextIdx]);
                                            }}
                                            aria-label="Testimoni sebelumnya"
                                            className="w-9 h-9 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                                        >
                                            <IconArrowLeft size={16} stroke={2.2} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const nextIdx = (safeTestimoniIdx + 1) % totalTestimoni;
                                                goToTestimoni(nextIdx, 'next');
                                                setPreviewTestimoni(testimoni_alumni[nextIdx]);
                                            }}
                                            aria-label="Testimoni berikutnya"
                                            className="w-9 h-9 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                                        >
                                            <IconArrowRight size={16} stroke={2.2} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
}
