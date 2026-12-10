import React, { useEffect, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, SpotlightCard } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconArrowRight,
    IconCalendar,
    IconCheck,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconFileText,
    IconFilter,
    IconSearch,
    IconTag,
    IconX,
} from '@tabler/icons-react';

/**
 * Format tanggal Indonesia: 19 Okt 2026
 */
function formatTanggalIndo(dateStr) {
    if (!dateStr) return '';
    const iso = String(dateStr).slice(0, 10);
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export default function Berita({
    beritas = null,
    kategoris = [],
    header = null,
    filters = {},
}) {
    const [searchQuery, setSearchQuery] = useState(filters.q || '');
    const [selectedKategori, setSelectedKategori] = useState(filters.kategori || '');
    const [isKategoriOpen, setIsKategoriOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Menutup dropdown saat klik di luar area
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsKategoriOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const dataList = Array.isArray(beritas?.data) ? beritas.data : [];
    const kategoriList = Array.isArray(kategoris) ? kategoris : [];
    const paginationLinks = beritas?.links || [];
    const hasFilter = Boolean(searchQuery || selectedKategori);

    const activeKategoriObj = kategoriList.find((k) => k.slug_kategori === selectedKategori);
    const activeKategoriLabel = activeKategoriObj ? activeKategoriObj.nama_kategori : 'Semua Kategori';

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(
            '/berita',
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
            '/berita',
            {
                q: searchQuery.trim() || undefined,
                kategori: slug || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Temukan Informasi {Terbaru} dari SMK PGRI Gumelar';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Ikuti berbagai informasi, kegiatan, prestasi, dan pengumuman resmi terbaru seputar SMK PGRI Gumelar melalui halaman ini.';

    return (
        <PublicLayout title="Berita & Pengumuman">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION - PRESISI FIGMA (Node 1983:1427) */}
                <section className="pt-16 pb-10 lg:pt-20 lg:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman, ['Informasi Terbaru', 'Terbaru'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>

                    {/* SEARCH & FILTER BAR */}
                    <ScrollReveal immediate variant="fade-up" delay={220} className="mt-8 max-w-3xl mx-auto relative z-30">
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
                                                '/berita',
                                                { kategori: selectedKategori || undefined },
                                                { preserveState: true, replace: true }
                                            );
                                        }
                                    }}
                                    placeholder="Cari berita..."
                                    className="w-full text-xs sm:text-sm text-[#252525] bg-transparent border-none focus:outline-hidden focus:ring-0 placeholder:text-slate-400 py-1 font-body"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            router.get(
                                                '/berita',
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
                                            <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                                Kategori Berita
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

                                <button
                                    type="submit"
                                    className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                >
                                    Cari
                                </button>
                            </div>
                        </form>
                    </ScrollReveal>
                </section>

                {/* GRID DAFTAR BERITA */}
                <section className="pb-20 lg:pb-28 bg-white">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {dataList.length === 0 ? (
                            <EmptyState
                                title={
                                    hasFilter
                                        ? 'Tidak Ada Berita yang Sesuai'
                                        : 'Belum Ada Berita Terbaru'
                                }
                                description={
                                    hasFilter
                                        ? 'Coba gunakan kata kunci pencarian lain atau pilih kategori yang berbeda.'
                                        : 'Informasi kegiatan, prestasi, dan pengumuman resmi dari SMK PGRI Gumelar akan dipublikasikan di sini.'
                                }
                                actionText={hasFilter ? 'Reset Filter Pencarian' : null}
                                actionVariant="dark"
                                onAction={() => {
                                    setSearchQuery('');
                                    setSelectedKategori('');
                                    router.get('/berita');
                                }}
                            />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                                {dataList.map((item, idx) => {
                                    const kategori =
                                        item.kategori_berita?.nama_kategori || 'Kegiatan Sekolah';
                                    const tanggalTampil = formatTanggalIndo(item.tanggal_publikasi);

                                    return (
                                        <ScrollReveal
                                            key={item.id || idx}
                                            variant="tilt-up"
                                            delay={(idx % 3) * 80}
                                            className="h-full"
                                        >
                                            <SpotlightCard className="h-full rounded-3xl">
                                                <article
                                                    className="h-full bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-blue-200"
                                                >
                                            <div>
                                                {/* Thumbnail Gambar */}
                                                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                                                    <img
                                                        src={
                                                            item.gambar_sampul_berita ||
                                                            'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80'
                                                        }
                                                        alt={item.judul_berita}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src =
                                                                'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80';
                                                        }}
                                                    />
                                                </div>

                                                {/* Konten Berita */}
                                                <div className="p-6">
                                                    {/* Meta: Kategori & Tanggal */}
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100">
                                                            {kategori}
                                                        </span>
                                                        <span className="flex items-center gap-1.5 text-xs text-[rgba(37,37,37,0.6)] font-medium">
                                                            <IconCalendar size={14} className="text-[#4F6BED]" />
                                                            {tanggalTampil}
                                                        </span>
                                                    </div>

                                                    {/* Judul Berita */}
                                                    <h3 className="text-lg font-bold text-[#252525] font-heading leading-snug line-clamp-2 group-hover:text-[#4F6BED] transition-colors">
                                                        <Link href={`/berita/${item.slug_berita || item.id}`}>
                                                            {item.judul_berita}
                                                        </Link>
                                                    </h3>

                                                    {/* Kutipan Ringkasan */}
                                                    <p className="text-xs sm:text-sm text-[rgba(37,37,37,0.7)] mt-2.5 leading-relaxed font-body line-clamp-3">
                                                        {item.isi_konten_berita
                                                            ? item.isi_konten_berita.replace(/<[^>]*>?/gm, '')
                                                            : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Footer Card: Link Selengkapnya */}
                                            <div className="px-6 pb-6 pt-2">
                                                <Link
                                                    href={`/berita/${item.slug_berita || item.id}`}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F6BED] hover:text-[#3D56C9] group-hover:gap-2.5 transition-all"
                                                >
                                                    <span>Baca Selengkapnya</span>
                                                    <IconArrowRight size={15} />
                                                </Link>
                                            </div>
                                        </article>
                                            </SpotlightCard>
                                        </ScrollReveal>
                                    );
                                })}
                            </div>
                        )}

                        {/* PAGINATION LINKS */}
                        {paginationLinks.length > 3 && (
                            <ScrollReveal variant="fade-up" delay={80}>
                                <div className="mt-14 flex items-center justify-center gap-1.5">
                                {paginationLinks.map((link, lIdx) => {
                                    if (!link.url && link.label === '&laquo; Previous') {
                                        return (
                                            <span
                                                key={lIdx}
                                                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 cursor-not-allowed"
                                            >
                                                <IconChevronLeft size={18} />
                                            </span>
                                        );
                                    }
                                    if (!link.url && link.label === 'Next &raquo;') {
                                        return (
                                            <span
                                                key={lIdx}
                                                className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 cursor-not-allowed"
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
                                            className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold transition ${link.active
                                                ? 'bg-[#4F6BED] text-white shadow-md'
                                                : 'bg-white hover:bg-slate-100 text-[#252525] border border-slate-200'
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
                                </div>
                            </ScrollReveal>
                        )}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
