import React, { useMemo, useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, MagneticWrap } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconDownload,
    IconExternalLink,
    IconFileTypePdf,
    IconSearch,
    IconX,
} from '@tabler/icons-react';

/**
 * Format tanggal Indonesia: 1 Des 2026
 */
function formatTanggalIndo(dateStr) {
    if (!dateStr) return '';
    const iso = String(dateStr).slice(0, 10);
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const date = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(dateStr);
    if (isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export default function Unduhan({ unduhans = [], header = null, filters = {} }) {
    const [searchInput, setSearchInput] = useState(filters.q || '');
    const [searchQuery, setSearchQuery] = useState(filters.q || '');

    const daftarUnduhan = Array.isArray(unduhans) ? unduhans : [];

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearchQuery(searchInput);
    };

    // Filter pencarian
    const filteredUnduhans = useMemo(() => {
        if (!searchQuery.trim()) return daftarUnduhan;
        const q = searchQuery.toLowerCase();
        return daftarUnduhan.filter((item) =>
            String(item?.nama_dokumen || '').toLowerCase().includes(q)
        );
    }, [daftarUnduhan, searchQuery]);

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Pusat {Unduhan} Dokumen Resmi';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Akses dan unduh formulir resmi, kalender pendidikan, tata tertib, SOP sekolah, dan dokumen administrasi publik SMK PGRI Gumelar secara praktis.';

    return (
        <PublicLayout title="Pusat Unduhan">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION */}
                <section className="pt-16 pb-10 lg:pt-20 lg:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman, ['Unduhan'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>

                    {/* SEARCH BAR (SERAGAM DENGAN BERITA & KESISWAAN) */}
                    <ScrollReveal immediate variant="fade-up" delay={220} className="mt-8 max-w-2xl mx-auto">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-col sm:flex-row items-center gap-3 bg-white p-2 rounded-2xl sm:rounded-full border border-slate-200/90 shadow-xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all"
                        >
                            <div className="flex items-center gap-2.5 px-4 flex-grow w-full">
                                <IconSearch size={20} className="text-blue-500 shrink-0" />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSearchInput(val);
                                        if (val === '') {
                                            setSearchQuery('');
                                        }
                                    }}
                                    placeholder="Cari nama berkas atau formulir..."
                                    className="w-full text-xs sm:text-sm text-[#252525] bg-transparent border-none focus:outline-hidden focus:ring-0 placeholder:text-slate-400 py-1 font-body"
                                />
                                {searchInput && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchInput('');
                                            setSearchQuery('');
                                        }}
                                        className="text-slate-400 hover:text-slate-600 transition p-1"
                                        aria-label="Hapus pencarian"
                                    >
                                        <IconX size={16} />
                                    </button>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="w-full sm:w-auto px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                            >
                                Cari
                            </button>
                        </form>
                    </ScrollReveal>
                </section>

                {/* DAFTAR DOKUMEN UNDUHAN (OPSI A: COMPACT DIRECTORY LIST) */}
                <section className="pb-20 lg:pb-28 bg-white">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {filteredUnduhans.length === 0 ? (
                            <EmptyState
                                title={
                                    searchQuery
                                        ? 'Berkas Tidak Ditemukan'
                                        : 'Belum Ada Dokumen Unduhan'
                                }
                                description={
                                    searchQuery
                                        ? `Tidak ada dokumen publik yang cocok dengan kata kunci "${searchQuery}".`
                                        : 'Pusat dokumen dan berkas administrasi publik belum tersedia atau belum ada berkas yang diunggah.'
                                }
                                actionText={searchQuery ? 'Reset Pencarian' : null}
                                actionVariant="dark"
                                onAction={() => {
                                    setSearchInput('');
                                    setSearchQuery('');
                                }}
                            />
                        ) : (
                            <ScrollReveal variant="fade-up" delay={100}>
                                <div className="bg-white border border-stroke-card rounded-3xl shadow-xs overflow-hidden">
                                {/* Header Direktori */}
                                <div className="px-6 sm:px-8 py-4 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs sm:text-sm text-slate-600 font-medium">
                                        Menampilkan{' '}
                                        <strong className="text-[#252525]">
                                            {filteredUnduhans.length}
                                        </strong>{' '}
                                        dokumen publik
                                    </span>
                                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100">
                                        Dokumen Resmi • Format PDF
                                    </span>
                                </div>

                                {/* Baris Dokumen */}
                                <div className="divide-y divide-slate-100">
                                    {filteredUnduhans.map((doc, idx) => {
                                        const downloadUrl = doc.id
                                            ? `/unduhan/${doc.id}/download`
                                            : doc.file_dokumen_pdf || '#';
                                        const filePreviewUrl = doc.file_dokumen_pdf || '#';
                                        const tanggalTampil = formatTanggalIndo(
                                            doc.updated_at || doc.created_at
                                        );

                                        return (
                                            <ScrollReveal
                                                key={doc.id || idx}
                                                variant="fade-up"
                                                delay={Math.min(idx * 50, 300)}
                                            >
                                                <div
                                                    className="px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-blue-50/25 transition-colors group"
                                                >
                                                {/* Kiri: Ikon + Judul + Metadata */}
                                                <div className="flex items-start sm:items-center gap-4 min-w-0">
                                                    <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100 group-hover:scale-105 transition-transform">
                                                        <IconFileTypePdf size={24} />
                                                    </div>

                                                    <div className="min-w-0 space-y-1">
                                                        <h3 className="text-sm sm:text-base font-bold text-[#252525] font-heading leading-snug group-hover:text-[#4F6BED] transition-colors break-words">
                                                            {doc.nama_dokumen}
                                                        </h3>
                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">
                                                                PDF
                                                            </span>
                                                            {tanggalTampil && (
                                                                <>
                                                                    <span className="text-slate-300">•</span>
                                                                    <span>
                                                                        Diperbarui {tanggalTampil}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Kanan: Aksi Pratinjau & Unduh */}
                                                <div className="flex items-center gap-2.5 shrink-0 sm:pl-4">
                                                    {filePreviewUrl && filePreviewUrl !== '#' && (
                                                        <a
                                                            href={filePreviewUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-600 hover:text-[#252525] text-xs font-semibold transition flex-1 sm:flex-initial"
                                                        >
                                                            <IconExternalLink size={14} />
                                                            <span>Buka</span>
                                                        </a>
                                                    )}

                                                    <MagneticWrap strength={0.18} className="flex-1 sm:flex-initial">
                                                        <a
                                                            href={downloadUrl}
                                                            download
                                                            className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white text-xs font-semibold shadow-xs transition whitespace-nowrap"
                                                        >
                                                            <IconDownload size={15} />
                                                            <span>Unduh Berkas</span>
                                                        </a>
                                                    </MagneticWrap>
                                                </div>
                                                </div>
                                            </ScrollReveal>
                                        );
                                    })}
                                </div>
                                </div>
                            </ScrollReveal>
                        )}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
