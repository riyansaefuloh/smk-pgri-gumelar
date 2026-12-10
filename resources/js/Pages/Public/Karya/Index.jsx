import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, {
    MagneticWrap,
    SplitTextReveal,
    TiltCard,
} from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconCheck,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconSearch,
    IconX,
} from '@tabler/icons-react';

const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
];

export default function KaryaIndex({
    karyas = null,
    kategoris = [],
    header = null,
    filters = {},
}) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedKategori, setSelectedKategori] = useState(filters.kategori || '');
    const [isKategoriOpen, setIsKategoriOpen] = useState(false);
    const [previewKarya, setPreviewKarya] = useState(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsKategoriOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (!previewKarya) return undefined;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setPreviewKarya(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [previewKarya]);

    const dataList = Array.isArray(karyas)
        ? karyas
        : Array.isArray(karyas?.data)
            ? karyas.data
            : [];
    const kategoriList = Array.isArray(kategoris) ? kategoris : [];
    const paginationLinks = !Array.isArray(karyas) && Array.isArray(karyas?.links)
        ? karyas.links
        : [];
    const hasFilter = Boolean(searchQuery || selectedKategori);

    const activeKategoriObj = kategoriList.find((k) => k.slug_kategori === selectedKategori);
    const activeKategoriLabel = activeKategoriObj ? activeKategoriObj.nama_kategori : 'Semua Kategori';

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(
            '/karya',
            {
                q: searchQuery.trim() || undefined,
                kategori: selectedKategori || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleKategoriChange = (slug) => {
        setSelectedKategori(slug);
        setIsKategoriOpen(false);
        router.get(
            '/karya',
            {
                q: searchQuery.trim() || undefined,
                kategori: slug || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedKategori('');
        router.get('/karya', {}, { preserveState: true, replace: true });
    };

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Eksplorasi {Karya} dan Kreativitas';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Lihat berbagai kegiatan praktik dan karya siswa SMK PGRI Gumelar dalam mengembangkan keterampilan, kreativitas, dan pengalaman di bidang otomotif.';

    return (
        <PublicLayout title="Karya & Inovasi Siswa">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION */}
                <section className="pt-16 pb-10 lg:pt-20 lg:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate baseDelay={60} stagger={45}>
                            {renderHeroTitle(judulHalaman, ['Karya', 'Kreativitas'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal variant="blur-up" delay={140} immediate>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>

                    {/* SEARCH & FILTER BAR */}
                    <ScrollReveal variant="fade-up" delay={220} immediate className="mt-8 max-w-3xl mx-auto">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-col sm:flex-row items-center gap-3 bg-white p-2 rounded-2xl sm:rounded-full border border-slate-200/90 shadow-xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all"
                        >
                            <div className="flex items-center gap-2.5 px-4 flex-grow w-full">
                                <IconSearch size={20} className="text-blue-500 shrink-0" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSearchQuery(val);
                                        if (val === '') {
                                            router.get(
                                                '/karya',
                                                { kategori: selectedKategori || undefined },
                                                { preserveState: true, replace: true }
                                            );
                                        }
                                    }}
                                    placeholder="Cari karya siswa..."
                                    className="w-full text-xs sm:text-sm text-[#252525] bg-transparent border-none focus:outline-hidden focus:ring-0 placeholder:text-slate-400 py-1 font-body"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            router.get(
                                                '/karya',
                                                { kategori: selectedKategori || undefined },
                                                { preserveState: true, replace: true }
                                            );
                                        }}
                                        className="text-slate-400 hover:text-slate-600 transition p-1"
                                        aria-label="Hapus pencarian"
                                    >
                                        <IconX size={16} />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-3 relative">
                                {/* CUSTOM DROPDOWN KATEGORI */}
                                <div className="relative flex-1 sm:flex-initial min-w-0 sm:w-auto" ref={dropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => setIsKategoriOpen(!isKategoriOpen)}
                                        className={`text-xs sm:text-sm font-medium rounded-full px-4 py-2 flex items-center justify-between gap-2.5 transition w-full sm:w-auto sm:min-w-[155px] focus:outline-none ${
                                            isKategoriOpen
                                                ? 'bg-blue-50/60 border border-blue-500 text-blue-600 ring-2 ring-blue-500/20'
                                                : 'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#252525] hover:border-slate-300'
                                        }`}
                                    >
                                        <span className="truncate">{activeKategoriLabel}</span>
                                        <IconChevronDown
                                            size={16}
                                            className={`transition-transform duration-200 shrink-0 ${
                                                isKategoriOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                                            }`}
                                        />
                                    </button>

                                    {/* MENU POPUP KATEGORI */}
                                    {isKategoriOpen && (
                                        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full min-w-[200px] sm:w-60 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                                            <div className="px-3.5 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-left">
                                                Kategori Karya
                                            </div>
                                            <div className="max-h-60 overflow-y-auto space-y-0.5 px-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleKategoriChange('')}
                                                    className={`w-full text-left px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between transition ${
                                                        !selectedKategori
                                                            ? 'bg-blue-50 text-blue-600 font-semibold'
                                                            : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                                                    }`}
                                                >
                                                    <span>Semua Kategori</span>
                                                    {!selectedKategori && (
                                                        <IconCheck size={16} className="text-blue-600 shrink-0" />
                                                    )}
                                                </button>
                                                {kategoriList.map((kat) => (
                                                    <button
                                                        key={kat.id}
                                                        type="button"
                                                        onClick={() => handleKategoriChange(kat.slug_kategori)}
                                                        className={`w-full text-left px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between transition ${
                                                            selectedKategori === kat.slug_kategori
                                                                ? 'bg-blue-50 text-blue-600 font-semibold'
                                                                : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                                                        }`}
                                                    >
                                                        <span className="truncate">{kat.nama_kategori}</span>
                                                        {selectedKategori === kat.slug_kategori && (
                                                            <IconCheck size={16} className="text-blue-600 shrink-0" />
                                                        )}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <MagneticWrap strength={0.18}>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                    >
                                        Cari
                                    </button>
                                </MagneticWrap>
                            </div>
                        </form>
                    </ScrollReveal>
                </section>

                {/* GRID KATALOG KARYA SISWA (DESIGN OVERLAY CARD SESUAI FIGMA) */}
                <section className="pb-20 lg:pb-28 bg-white">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {dataList.length === 0 ? (
                            <EmptyState
                                title={
                                    hasFilter
                                        ? 'Karya Tidak Ditemukan'
                                        : 'Belum Ada Karya Siswa'
                                }
                                description={
                                    hasFilter
                                        ? 'Tidak ada karya atau inovasi siswa yang cocok dengan kata kunci atau kategori yang dipilih.'
                                        : 'Etalase karya dan kreativitas praktik siswa SMK PGRI Gumelar akan segera ditampilkan di sini.'
                                }
                                actionText={hasFilter ? 'Reset Filter Pencarian' : null}
                                actionVariant="dark"
                                onAction={resetFilters}
                            />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                                {dataList.map((item, idx) => {
                                    const kategoriNama =
                                        item.kategori_karya?.nama_kategori || 'Karya Siswa';
                                    const fallbackImg = FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];

                                    return (
                                        <ScrollReveal
                                            key={item.id || idx}
                                            variant="tilt-up"
                                            delay={(idx % 6) * 70}
                                            className="h-full"
                                        >
                                            <TiltCard maxTilt={4} className="h-full rounded-3xl">
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewKarya(item)}
                                                    className="relative aspect-[8/9] w-full rounded-3xl overflow-hidden bg-slate-900 border border-stroke-card shadow-xs hover:shadow-xl transition-all group text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                                                >
                                                    {/* Gambar Full-Bleed */}
                                                    <img
                                                        src={item.foto_karya || fallbackImg}
                                                        alt={item.judul_karya}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = fallbackImg;
                                                        }}
                                                    />

                                                    {/* Scrim Gelap Bawah (Meningkat saat hover agar deskripsi terbaca jelas) */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent group-hover:from-slate-950/95 group-hover:via-slate-950/60 transition-colors duration-300" />

                                                    {/* Konten Overlay Bawah */}
                                                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex flex-col justify-end">
                                                        <span className="inline-block w-fit px-3.5 py-1 rounded-full text-xs font-medium bg-slate-950/60 backdrop-blur-xs text-[#93C5FD] border border-[#60A5FA]/70">
                                                            {kategoriNama}
                                                        </span>

                                                        <h3 className="mt-3 text-lg sm:text-xl font-bold text-white font-heading leading-snug line-clamp-2">
                                                            {item.judul_karya}
                                                        </h3>

                                                        {item.deskripsi_karya && (
                                                            <div className="max-h-0 opacity-0 group-hover:max-h-28 group-hover:opacity-100 group-hover:mt-2 transition-all duration-300 overflow-hidden">
                                                                <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-body line-clamp-3">
                                                                    {item.deskripsi_karya}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </button>
                                            </TiltCard>
                                        </ScrollReveal>
                                    );
                                })}
                            </div>
                        )}

                        {/* PAGINATION LINKS */}
                        {paginationLinks.length > 3 && (
                            <ScrollReveal variant="fade-up" delay={100} className="mt-14 flex items-center justify-center gap-1.5">
                                {paginationLinks.map((link, lIdx) => {
                                    if (!link.url && link.label === '&laquo; Previous') {
                                        return (
                                            <span
                                                key={lIdx}
                                                className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-300 cursor-not-allowed"
                                            >
                                                <IconChevronLeft size={18} />
                                            </span>
                                        );
                                    }
                                    if (!link.url && link.label === 'Next &raquo;') {
                                        return (
                                            <span
                                                key={lIdx}
                                                className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-300 cursor-not-allowed"
                                            >
                                                <IconChevronRight size={18} />
                                            </span>
                                        );
                                    }

                                    const isPrev = link.label.includes('Previous');
                                    const isNext = link.label.includes('Next');

                                    return (
                                        <Link
                                            key={lIdx}
                                            href={link.url || '#'}
                                            preserveScroll
                                            className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold transition ${
                                                link.active
                                                    ? 'bg-[#4F6BED] text-white shadow-md'
                                                    : isPrev || isNext
                                                        ? 'bg-white hover:bg-slate-100 text-[#252525] border border-slate-200'
                                                        : 'text-slate-500 hover:bg-slate-100 hover:text-[#252525]'
                                            }`}
                                        >
                                            {isPrev ? (
                                                <IconChevronLeft size={18} />
                                            ) : isNext ? (
                                                <IconChevronRight size={18} />
                                            ) : (
                                                link.label
                                            )}
                                        </Link>
                                    );
                                })}
                            </ScrollReveal>
                        )}
                    </div>
                </section>
            </div>

            {/* MODAL DETAIL KARYA SISWA (SAAT KARTU DIKLIK) */}
            {previewKarya &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewKarya(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="karya-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-2xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            {/* Foto Karya */}
                            <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden shrink-0">
                                <img
                                    src={previewKarya.foto_karya || FALLBACK_IMAGES[0]}
                                    alt={previewKarya.judul_karya}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = FALLBACK_IMAGES[0];
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setPreviewKarya(null)}
                                    aria-label="Tutup detail karya"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white backdrop-blur-xs flex items-center justify-center transition"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            {/* Detail Konten */}
                            <div className="p-6 sm:p-8 overflow-y-auto space-y-3">
                                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100">
                                    {previewKarya.kategori_karya?.nama_kategori || 'Karya Siswa'}
                                </span>
                                <h3
                                    id="karya-detail-title"
                                    className="text-xl sm:text-2xl font-bold text-[#252525] font-heading leading-snug"
                                >
                                    {previewKarya.judul_karya}
                                </h3>
                                {previewKarya.deskripsi_karya && (
                                    <p className="text-xs sm:text-sm text-[rgba(37,37,37,0.75)] leading-relaxed font-body whitespace-pre-line pt-1">
                                        {previewKarya.deskripsi_karya}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </PublicLayout>
    );
}

