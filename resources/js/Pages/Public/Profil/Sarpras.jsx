import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import PublicLayout from '@/Layouts/PublicLayout';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, { SplitTextReveal, SpotlightCard } from '@/Components/Public/ScrollReveal';
import { IconBuilding, IconSearch, IconX } from '@tabler/icons-react';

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

function getKategoriLabel(item) {
    return (
        item?.kategori_sarpras?.nama_kategori ||
        item?.kategori_fasilitas ||
        'Sarana & Prasarana'
    );
}

function SarprasCard({ item, onSelect }) {
    const [imgFailed, setImgFailed] = useState(false);
    const kategoriLabel = getKategoriLabel(item);

    return (
        <button
            type="button"
            onClick={() => onSelect(item)}
            className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-200 flex flex-col text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4F6DF5]/40"
        >
            <div className="h-52 sm:h-56 w-full bg-[#EEF2FF] overflow-hidden flex items-center justify-center shrink-0">
                {item.foto_fasilitas && !imgFailed ? (
                    <img
                        src={item.foto_fasilitas}
                        alt={item.nama_fasilitas}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                    />
                ) : (
                    <div className="w-16 h-16 rounded-full bg-white text-[#4F6DF5] shadow-xs flex items-center justify-center">
                        <IconBuilding size={30} stroke={1.6} />
                    </div>
                )}
            </div>

            <div className="p-6 flex-1 flex flex-col gap-3">
                <span className="font-badge inline-block w-fit px-3.5 py-1 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                    {kategoriLabel}
                </span>

                <h2 className="font-heading text-base sm:text-lg font-bold text-[#1f1f1f] group-hover:text-[#4F6DF5] transition-colors leading-snug line-clamp-1">
                    {item.nama_fasilitas}
                </h2>

                {item.deskripsi_fasilitas && (
                    <p className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed line-clamp-2">
                        {item.deskripsi_fasilitas}
                    </p>
                )}
            </div>
        </button>
    );
}

export default function Sarpras({ sarpras = [], header = null }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedKategori, setSelectedKategori] = useState('all');
    const [previewItem, setPreviewItem] = useState(null);
    const [modalImgFailed, setModalImgFailed] = useState(false);

    const daftarSarpras = Array.isArray(sarpras) ? sarpras : [];

    const kategoriOptions = useMemo(() => {
        const unique = new Set();
        daftarSarpras.forEach((item) => {
            const label = getKategoriLabel(item);
            if (label) unique.add(label);
        });
        return Array.from(unique);
    }, [daftarSarpras]);

    const filteredSarpras = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return daftarSarpras.filter((item) => {
            const label = getKategoriLabel(item);
            if (selectedKategori !== 'all' && label !== selectedKategori) {
                return false;
            }
            if (!q) return true;
            return (
                (item.nama_fasilitas && item.nama_fasilitas.toLowerCase().includes(q)) ||
                (item.deskripsi_fasilitas && item.deskripsi_fasilitas.toLowerCase().includes(q)) ||
                label.toLowerCase().includes(q)
            );
        });
    }, [daftarSarpras, searchQuery, selectedKategori]);

    useEffect(() => {
        if (!previewItem) return undefined;
        setModalImgFailed(false);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setPreviewItem(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [previewItem]);

    const judulTampil =
        header?.judul_header ||
        header?.judul_halaman ||
        'Sarana & {Prasarana} Sekolah';

    const subjudulTampil =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Fasilitas ruang belajar, bengkel praktik, dan sarana pendukung SMK PGRI Gumelar untuk menunjang pembelajaran kejuruan yang optimal.';

    const hasActiveFilter = searchQuery.trim() !== '' || selectedKategori !== 'all';

    return (
        <PublicLayout title="Sarana & Prasarana">
            <div className="bg-white min-h-screen">
                {/* HEADER HALAMAN */}
                <section className="pt-14 pb-10 lg:pt-16 lg:pb-12 bg-white">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3">
                        <ScrollReveal variant="fade-in" immediate delay={40}>
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Profil Sekolah
                            </span>
                        </ScrollReveal>
                        <h1 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#1f1f1f] tracking-tight leading-tight">
                            <SplitTextReveal immediate baseDelay={80} stagger={42} duration={750}>
                                {renderHighlightedTitle(judulTampil, [
                                    'Prasarana',
                                    'Fasilitas',
                                    'Sarana',
                                ])}
                            </SplitTextReveal>
                        </h1>
                        <ScrollReveal variant="blur-up" immediate delay={180}>
                            <p className="font-body text-sm sm:text-base text-[#525252] max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
                                {subjudulTampil}
                            </p>
                        </ScrollReveal>

                        {/* PENCARIAN & FILTER KATEGORI */}
                        {daftarSarpras.length > 0 && (
                            <ScrollReveal variant="fade-up" immediate delay={240} className="pt-5 space-y-4">
                                <div className="max-w-xl mx-auto flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-full border border-slate-200/90 shadow-xs focus-within:border-[#4F6DF5] focus-within:ring-2 focus-within:ring-[#4F6DF5]/20 transition-all">
                                    <IconSearch size={18} className="text-[#4F6DF5] shrink-0" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Cari ruang kelas, bengkel praktik, atau fasilitas..."
                                        className="w-full border-0 bg-transparent p-0 text-sm text-[#1f1f1f] placeholder:text-slate-400 focus:ring-0 font-body"
                                    />
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery('')}
                                            aria-label="Hapus pencarian"
                                            className="text-slate-400 hover:text-[#1f1f1f] transition-colors cursor-pointer"
                                        >
                                            <IconX size={16} />
                                        </button>
                                    )}
                                </div>

                                {kategoriOptions.length > 1 && (
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedKategori('all')}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                selectedKategori === 'all'
                                                    ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                    : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                            }`}
                                        >
                                            Semua ({daftarSarpras.length})
                                        </button>
                                        {kategoriOptions.map((kat) => {
                                            const active = selectedKategori === kat;
                                            return (
                                                <button
                                                    key={kat}
                                                    type="button"
                                                    onClick={() => setSelectedKategori(kat)}
                                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                        active
                                                            ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                            : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                                    }`}
                                                >
                                                    {kat}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollReveal>
                        )}
                    </div>
                </section>

                {/* DAFTAR SARANA & PRASARANA */}
                <section className="py-12 lg:py-16 bg-[#F8FAFC] border-t border-stroke-card">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {daftarSarpras.length === 0 ? (
                            <div className="max-w-3xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-12 text-center space-y-3">
                                <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                    <IconBuilding size={30} stroke={1.6} />
                                </div>
                                <h2 className="font-heading text-lg font-bold text-[#1f1f1f]">
                                    Data Sarana &amp; Prasarana Belum Tersedia
                                </h2>
                                <p className="font-body text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
                                    Daftar fasilitas dan prasarana sekolah dapat ditambahkan melalui Panel Admin CMS.
                                </p>
                            </div>
                        ) : filteredSarpras.length === 0 ? (
                            <div className="max-w-xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-10 text-center space-y-3">
                                <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                    Tidak Ada Fasilitas yang Cocok
                                </p>
                                <p className="font-body text-sm text-[#525252]">
                                    Coba ubah kata kunci pencarian atau pilih kategori lain.
                                </p>
                                {hasActiveFilter && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSelectedKategori('all');
                                        }}
                                        className="inline-flex items-center px-4 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Reset Filter
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                                {filteredSarpras.map((item, idx) => (
                                    <ScrollReveal
                                        key={item.id || idx}
                                        variant="tilt-up"
                                        delay={(idx % 3) * 85}
                                        duration={750}
                                        className="h-full"
                                    >
                                        <SpotlightCard className="h-full rounded-3xl">
                                            <SarprasCard
                                                item={item}
                                                onSelect={setPreviewItem}
                                            />
                                        </SpotlightCard>
                                    </ScrollReveal>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* MODAL DETAIL SARANA & PRASARANA */}
            {previewItem &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewItem(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="sarpras-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-2xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="relative aspect-[16/10] bg-[#EEF2FF] overflow-hidden shrink-0 flex items-center justify-center">
                                {previewItem.foto_fasilitas && !modalImgFailed ? (
                                    <img
                                        src={previewItem.foto_fasilitas}
                                        alt={previewItem.nama_fasilitas}
                                        onError={() => setModalImgFailed(true)}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <IconBuilding size={44} className="text-[#4F6DF5]" />
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPreviewItem(null)}
                                    aria-label="Tutup detail fasilitas"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/60 hover:bg-slate-950/80 text-white backdrop-blur-xs flex items-center justify-center transition cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            <div className="p-6 sm:p-8 overflow-y-auto space-y-3">
                                <span className="font-badge inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                                    {getKategoriLabel(previewItem)}
                                </span>
                                <h3
                                    id="sarpras-detail-title"
                                    className="text-xl sm:text-2xl font-bold text-[#1f1f1f] font-heading leading-snug"
                                >
                                    {previewItem.nama_fasilitas}
                                </h3>
                                {previewItem.deskripsi_fasilitas && (
                                    <p className="text-xs sm:text-sm text-[#525252] leading-relaxed font-body whitespace-pre-line pt-1">
                                        {previewItem.deskripsi_fasilitas}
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
