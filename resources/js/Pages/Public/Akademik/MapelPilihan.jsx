import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, SpotlightCard } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconArrowRight,
    IconBook2,
    IconBriefcase,
    IconCheck,
    IconChevronDown,
    IconChevronUp,
    IconInfoCircle,
    IconListDetails,
    IconNotebook,
} from '@tabler/icons-react';

export default function MapelPilihan({ mapel = [], header = null }) {
    const [expandedIds, setExpandedIds] = useState([]);

    const toggleExpand = (id) => {
        setExpandedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    const daftarMapel = Array.isArray(mapel) ? mapel : [];

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Eksplorasi Mata Pelajaran {Pilihan}';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Kembangkan kompetensi spesifik dan minat kejuruanmu melalui mata pelajaran pilihan yang dirancang selaras dengan tren dunia industri modern.';

    return (
        <PublicLayout title="Mata Pelajaran Pilihan">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION */}
                <section className="pt-16 pb-12 lg:pt-20 lg:pb-16 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman, ['Mata Pelajaran Pilihan', 'Pilihan'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>
                </section>

            {/* DAFTAR KARTU MAPEL PILIHAN */}
            <section className="pb-20 lg:pb-28 bg-white">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                    {daftarMapel.length === 0 ? (
                        <EmptyState
                            title="Belum Ada Mata Pelajaran Pilihan"
                            description="Daftar mata pelajaran pilihan kejuruan Fase F (Kelas XI & XII) sedang disusun dan diselaraskan bersama kurikulum mitra industri."
                            actionText="Daftar Siswa Baru (SPMB)"
                            actionHref="/spmb"
                            actionVariant="dark"
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                            {daftarMapel.map((item, idx) => {
                                const isExpanded = expandedIds.includes(item.id || idx);
                                const materiList = item.materi
                                    ? item.materi
                                          .split('\n')
                                          .map((m) => m.trim())
                                          .filter((m) => m.length > 0)
                                    : [];

                                return (
                                    <ScrollReveal
                                        key={item.id || idx}
                                        variant="tilt-up"
                                        delay={(idx % 2) * 90}
                                        className="h-full"
                                    >
                                        <SpotlightCard className="h-full rounded-3xl">
                                            <div
                                                className="h-full bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-blue-200 group"
                                            >
                                        <div>
                                            {/* Foto Sampul Mapel (Rasio Landscape 16:10 Standar Modern) */}
                                            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-slate-100">
                                                <img
                                                    src={
                                                        item.foto_sampul ||
                                                        (idx === 0
                                                            ? 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=800&q=80'
                                                            : 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80')
                                                    }
                                                    alt={item.nama_mapel}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src =
                                                            'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80';
                                                    }}
                                                />
                                            </div>

                                            {/* Body Card */}
                                            <div className="p-6 sm:p-7">
                                                {/* Badge Header Nomor */}
                                                <div className="mb-4">
                                                    <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F6BED] font-bold text-xs flex items-center justify-center font-number">
                                                        {String(idx + 1).padStart(2, '0')}
                                                    </span>
                                                </div>

                                                {/* Nama Mapel */}
                                                <h3 className="text-xl font-bold text-[#252525] font-heading leading-snug line-clamp-2">
                                                    {item.nama_mapel}
                                                </h3>

                                                {/* Deskripsi */}
                                                <p className="text-xs sm:text-sm text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body">
                                                    {item.deskripsi}
                                                </p>

                                                {/* Materi Pokok Pembelajaran */}
                                                {materiList.length > 0 && (
                                                    <div className="mt-5 pt-4 border-t border-slate-100">
                                                        <div className="flex items-center justify-between mb-2.5">
                                                            <span className="text-xs font-bold text-[#4F6BED] uppercase tracking-wider flex items-center gap-1.5">
                                                                <IconListDetails size={15} />
                                                                Materi Pokok Pembelajaran
                                                            </span>
                                                            {materiList.length > 3 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleExpand(item.id || idx)}
                                                                    className="text-[11px] font-semibold text-slate-500 hover:text-[#4F6BED] flex items-center gap-0.5"
                                                                >
                                                                    <span>{isExpanded ? 'Ringkas' : 'Semua'}</span>
                                                                    {isExpanded ? (
                                                                        <IconChevronUp size={14} />
                                                                    ) : (
                                                                        <IconChevronDown size={14} />
                                                                    )}
                                                                </button>
                                                            )}
                                                        </div>

                                                        <ul className="space-y-2">
                                                            {(isExpanded ? materiList : materiList.slice(0, 3)).map(
                                                                (m, mIdx) => (
                                                                    <li
                                                                        key={mIdx}
                                                                        className="flex items-start gap-2 text-xs text-[#252525] font-medium leading-relaxed"
                                                                    >
                                                                        <IconCheck
                                                                            size={15}
                                                                            className="text-[#4F6BED] shrink-0 mt-0.5"
                                                                        />
                                                                        <span>{m}</span>
                                                                    </li>
                                                                )
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}

                                                {/* Prospek Karir & Relevansi */}
                                                {item.prospek_karir && (
                                                    <div className="mt-6 pt-4 border-t border-slate-100">
                                                        <div className="p-3.5 rounded-2xl bg-[#EEF2FF]/60 border border-blue-100/70">
                                                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#4F6BED] uppercase tracking-wide mb-1">
                                                                <IconBriefcase size={14} />
                                                                <span>Prospek Relevan</span>
                                                            </div>
                                                            <p className="text-xs text-[#252525] font-medium leading-relaxed font-body">
                                                                {item.prospek_karir}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                            </div>
                                        </SpotlightCard>
                                    </ScrollReveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    </PublicLayout>
    );
}
