import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import PublicLayout from '@/Layouts/PublicLayout';
import ScrollReveal, {
    MagneticWrap,
    SplitTextReveal,
    SpotlightCard,
} from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconBriefcase,
    IconBuildingFactory2,
    IconCalendar,
    IconExternalLink,
    IconMapPin,
    IconSchool,
    IconSearch,
    IconX,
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

function formatTanggalIndo(dateValue) {
    if (!dateValue) return '-';
    const raw = String(dateValue).slice(0, 10);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return raw;
    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function isPastDeadline(dateValue) {
    if (!dateValue) return false;
    const raw = String(dateValue).slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    return raw < today;
}

function stripHtmlText(raw) {
    if (!raw) return '';
    return String(raw).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function LowonganCard({ item, onSelect }) {
    const expired = isPastDeadline(item.batas_akhir_lamaran);

    return (
        <SpotlightCard className="h-full rounded-3xl" color="rgba(79, 109, 245, 0.08)">
            <article className="h-full bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow duration-200">
            <div className="space-y-4">
                {/* Bar Atas: Tipe Pekerjaan & Status Batas Waktu */}
                <div className="flex items-center justify-between gap-2">
                    <span className="font-badge inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                        {item.tipe_pekerjaan || 'Lowongan'}
                    </span>
                    <span
                        className={`font-badge inline-block px-3 py-0.5 rounded-full text-[11px] font-semibold ${
                            expired
                                ? 'bg-slate-100 text-slate-500'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                        }`}
                    >
                        {expired ? 'Berakhir' : 'Dibuka'}
                    </span>
                </div>

                {/* Posisi & Perusahaan */}
                <div className="space-y-1.5">
                    <h2 className="font-heading text-lg font-bold text-[#1f1f1f] leading-snug line-clamp-2">
                        {item.posisi_pekerjaan}
                    </h2>
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#4F6DF5]">
                        <IconBuildingFactory2 size={16} className="shrink-0" />
                        <span className="truncate">{item.nama_perusahaan_mitra}</span>
                    </div>
                </div>

                {/* Metadata Lokasi, Pendidikan, Batas Akhir */}
                <div className="space-y-2 text-xs text-[#525252] font-body">
                    {item.lokasi_penempatan && (
                        <div className="flex items-center gap-2">
                            <IconMapPin size={15} className="text-[#94A3B8] shrink-0" />
                            <span className="truncate">{item.lokasi_penempatan}</span>
                        </div>
                    )}
                    {item.pendidikan_minimal && (
                        <div className="flex items-center gap-2">
                            <IconSchool size={15} className="text-[#94A3B8] shrink-0" />
                            <span className="truncate">Min. {item.pendidikan_minimal}</span>
                        </div>
                    )}
                    {item.batas_akhir_lamaran && (
                        <div className="flex items-center gap-2">
                            <IconCalendar size={15} className="text-[#94A3B8] shrink-0" />
                            <span>Batas lamaran: {formatTanggalIndo(item.batas_akhir_lamaran)}</span>
                        </div>
                    )}
                </div>

                {/* Cuplikan Deskripsi */}
                {item.deskripsi_pekerjaan && (
                    <p className="font-body text-xs sm:text-[13px] text-[#525252] leading-relaxed line-clamp-3">
                        {stripHtmlText(item.deskripsi_pekerjaan)}
                    </p>
                )}
            </div>

            {/* Aksi Bawah */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className="px-4 py-2 rounded-full border border-stroke-card hover:border-[#4F6DF5]/50 text-xs font-semibold text-[#525252] hover:text-[#4F6DF5] transition-colors cursor-pointer"
                >
                    Lihat Detail
                </button>

                {item.link_pendaftaran && (
                    <MagneticWrap strength={0.18}>
                        <a
                            href={item.link_pendaftaran}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                                expired
                                    ? 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                    : 'bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white shadow-xs'
                            }`}
                        >
                            <span>Lamar</span>
                            <IconExternalLink size={14} />
                        </a>
                    </MagneticWrap>
                )}
            </div>
        </article>
        </SpotlightCard>
    );
}

export default function BkkIndex({ lowongans = [], header = null }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTipe, setSelectedTipe] = useState('all');
    const [previewLowongan, setPreviewLowongan] = useState(null);

    const daftarLowongan = Array.isArray(lowongans) ? lowongans : [];

    const tipeOptions = useMemo(() => {
        const unique = new Set();
        daftarLowongan.forEach((item) => {
            if (item?.tipe_pekerjaan && String(item.tipe_pekerjaan).trim() !== '') {
                unique.add(String(item.tipe_pekerjaan).trim());
            }
        });
        return Array.from(unique);
    }, [daftarLowongan]);

    const filteredLowongans = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return daftarLowongan.filter((item) => {
            if (
                selectedTipe !== 'all' &&
                String(item.tipe_pekerjaan || '').trim() !== selectedTipe
            ) {
                return false;
            }
            if (!q) return true;
            return (
                (item.posisi_pekerjaan && item.posisi_pekerjaan.toLowerCase().includes(q)) ||
                (item.nama_perusahaan_mitra && item.nama_perusahaan_mitra.toLowerCase().includes(q)) ||
                (item.lokasi_penempatan && item.lokasi_penempatan.toLowerCase().includes(q)) ||
                (item.pendidikan_minimal && item.pendidikan_minimal.toLowerCase().includes(q))
            );
        });
    }, [daftarLowongan, searchQuery, selectedTipe]);

    useEffect(() => {
        if (!previewLowongan) return undefined;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setPreviewLowongan(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [previewLowongan]);

    const judulTampil =
        header?.judul_header ||
        header?.judul_halaman ||
        'Bursa Kerja Khusus {(BKK)}';

    const subjudulTampil =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Informasi lowongan kerja terbaru dari perusahaan mitra industri untuk siswa tingkat akhir dan alumni SMK PGRI Gumelar.';

    const hasActiveFilter = searchQuery.trim() !== '' || selectedTipe !== 'all';

    return (
        <PublicLayout title="Bursa Kerja Khusus (BKK)">
            <div className="bg-white min-h-screen">
                {/* HEADER HALAMAN */}
                <section className="pt-14 pb-10 lg:pt-16 lg:pb-12 bg-white">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-3">
                        <ScrollReveal variant="fade-in" delay={40} immediate>
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Karier &amp; Alumni
                            </span>
                        </ScrollReveal>
                        <h1 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#1f1f1f] tracking-tight leading-tight">
                            <SplitTextReveal immediate baseDelay={80} stagger={45}>
                                {renderHighlightedTitle(judulTampil, [
                                    'Bursa Kerja',
                                    'Lowongan Kerja',
                                    '(BKK)',
                                    'BKK',
                                ])}
                            </SplitTextReveal>
                        </h1>
                        <ScrollReveal variant="blur-up" delay={160} immediate>
                            <p className="font-body text-sm sm:text-base text-[#525252] max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
                                {subjudulTampil}
                            </p>
                        </ScrollReveal>

                        {/* PENCARIAN & FILTER TIPE PEKERJAAN */}
                        {daftarLowongan.length > 0 && (
                            <ScrollReveal variant="fade-up" delay={240} immediate className="pt-5 space-y-4">
                                <div className="max-w-xl mx-auto flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-full border border-slate-200/90 shadow-xs focus-within:border-[#4F6DF5] focus-within:ring-2 focus-within:ring-[#4F6DF5]/20 transition-all">
                                    <IconSearch size={18} className="text-[#4F6DF5] shrink-0" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Cari posisi, nama perusahaan, atau lokasi..."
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

                                {tipeOptions.length > 1 && (
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTipe('all')}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                selectedTipe === 'all'
                                                    ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                    : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                            }`}
                                        >
                                            Semua ({daftarLowongan.length})
                                        </button>
                                        {tipeOptions.map((tipe) => {
                                            const active = selectedTipe === tipe;
                                            return (
                                                <button
                                                    key={tipe}
                                                    type="button"
                                                    onClick={() => setSelectedTipe(tipe)}
                                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                        active
                                                            ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                            : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                                    }`}
                                                >
                                                    {tipe}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollReveal>
                        )}
                    </div>
                </section>

                {/* DAFTAR LOWONGAN KERJA */}
                <section className="py-12 lg:py-16 bg-[#F8FAFC] border-t border-stroke-card">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {daftarLowongan.length === 0 ? (
                            <ScrollReveal variant="scale-up" delay={80}>
                                <div className="max-w-3xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-12 text-center space-y-3">
                                    <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                        <IconBriefcase size={30} stroke={1.6} />
                                    </div>
                                    <h2 className="font-heading text-lg font-bold text-[#1f1f1f]">
                                        Belum Ada Lowongan Kerja Aktif
                                    </h2>
                                    <p className="font-body text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
                                        Informasi lowongan kerja dari perusahaan mitra industri akan ditampilkan di halaman ini.
                                    </p>
                                </div>
                            </ScrollReveal>
                        ) : filteredLowongans.length === 0 ? (
                            <ScrollReveal variant="scale-up" delay={80}>
                                <div className="max-w-xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-10 text-center space-y-3">
                                    <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                        Tidak Ada Lowongan yang Cocok
                                    </p>
                                    <p className="font-body text-sm text-[#525252]">
                                        Coba ubah kata kunci pencarian atau pilih tipe pekerjaan lain.
                                    </p>
                                    {hasActiveFilter && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearchQuery('');
                                                setSelectedTipe('all');
                                            }}
                                            className="inline-flex items-center px-4 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                            Reset Filter
                                        </button>
                                    )}
                                </div>
                            </ScrollReveal>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                                {filteredLowongans.map((item, idx) => (
                                    <ScrollReveal
                                        key={item.id || idx}
                                        variant="fade-up"
                                        delay={(idx % 6) * 70}
                                        className="h-full"
                                    >
                                        <LowonganCard
                                            item={item}
                                            onSelect={setPreviewLowongan}
                                        />
                                    </ScrollReveal>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* MODAL DETAIL LOWONGAN KERJA */}
            {previewLowongan &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
                        onClick={() => setPreviewLowongan(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="bkk-detail-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-2xl bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 sm:p-8 border-b border-slate-100 flex items-start justify-between gap-4">
                                <div className="space-y-2 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-badge inline-block px-3.5 py-1 rounded-full text-xs font-medium bg-[#EEF2FF] text-[#4F6DF5]">
                                            {previewLowongan.tipe_pekerjaan || 'Lowongan'}
                                        </span>
                                        <span
                                            className={`font-badge inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                                isPastDeadline(previewLowongan.batas_akhir_lamaran)
                                                    ? 'bg-slate-100 text-slate-500'
                                                    : 'bg-emerald-50 text-emerald-700'
                                            }`}
                                        >
                                            {isPastDeadline(previewLowongan.batas_akhir_lamaran)
                                                ? 'Lamaran Berakhir'
                                                : 'Masih Dibuka'}
                                        </span>
                                    </div>
                                    <h3
                                        id="bkk-detail-title"
                                        className="font-heading text-xl sm:text-2xl font-bold text-[#1f1f1f] leading-snug"
                                    >
                                        {previewLowongan.posisi_pekerjaan}
                                    </h3>
                                    <div className="flex items-center gap-2 text-sm font-semibold text-[#4F6DF5]">
                                        <IconBuildingFactory2 size={17} className="shrink-0" />
                                        <span>{previewLowongan.nama_perusahaan_mitra}</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setPreviewLowongan(null)}
                                    aria-label="Tutup detail lowongan"
                                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition shrink-0 cursor-pointer"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            <div className="p-6 sm:p-8 overflow-y-auto space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#F8FAFC] border border-stroke-card text-xs">
                                    <div>
                                        <span className="block text-slate-500 mb-0.5">Lokasi</span>
                                        <span className="font-semibold text-[#1f1f1f]">
                                            {previewLowongan.lokasi_penempatan || '-'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-slate-500 mb-0.5">
                                            Pendidikan Minimal
                                        </span>
                                        <span className="font-semibold text-[#1f1f1f]">
                                            {previewLowongan.pendidikan_minimal || '-'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-slate-500 mb-0.5">
                                            Batas Akhir Lamaran
                                        </span>
                                        <span className="font-semibold text-[#1f1f1f]">
                                            {formatTanggalIndo(previewLowongan.batas_akhir_lamaran)}
                                        </span>
                                    </div>
                                </div>

                                {previewLowongan.deskripsi_pekerjaan && (
                                    <div className="space-y-2">
                                        <h4 className="font-heading text-sm font-bold text-[#1f1f1f]">
                                            Deskripsi &amp; Kualifikasi
                                        </h4>
                                        <div className="font-body text-xs sm:text-sm text-[#525252] leading-relaxed whitespace-pre-line">
                                            {stripHtmlText(previewLowongan.deskripsi_pekerjaan)}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {previewLowongan.link_pendaftaran && (
                                <div className="px-6 sm:px-8 py-4 border-t border-slate-100 bg-slate-50/70 flex justify-end">
                                    <a
                                        href={previewLowongan.link_pendaftaran}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                                    >
                                        <span>Lamar Sekarang</span>
                                        <IconExternalLink size={16} />
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>,
                    document.body
                )}
        </PublicLayout>
    );
}
