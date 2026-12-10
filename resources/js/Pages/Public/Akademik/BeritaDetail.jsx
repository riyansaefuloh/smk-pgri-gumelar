import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, ParallaxBox } from '@/Components/Public/ScrollReveal';
import {
    IconArrowLeft,
    IconArrowRight,
    IconCalendar,
    IconCheck,
    IconClock,
    IconShare2,
} from '@tabler/icons-react';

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
        month: 'long',
        year: 'numeric',
    }).format(date);
}

function estimateReadingMinutes(htmlOrText) {
    if (!htmlOrText) return 1;
    const plain = String(htmlOrText)
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (!plain) return 1;
    const wordCount = plain.split(' ').length;
    return Math.max(1, Math.ceil(wordCount / 180));
}

function formatArticleContent(rawContent) {
    if (!rawContent) return '';
    const trimmed = String(rawContent).trim();
    const hasHtmlTags = /<(p|h[1-6]|ul|ol|li|blockquote|div|br|strong|em)\b/i.test(trimmed);
    if (hasHtmlTags) {
        return trimmed;
    }
    const escaped = trimmed
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return escaped.replace(/\n/g, '<br />');
}

export default function BeritaDetail({ berita = {}, berita_terkait = [] }) {
    const [copied, setCopied] = useState(false);
    const itemBerita = berita || {};

    const kategori = itemBerita.kategori_berita?.nama_kategori || 'Pengumuman Sekolah';
    const tanggalTampil = formatTanggalIndo(itemBerita.tanggal_publikasi);
    const estimasiBaca = useMemo(
        () => estimateReadingMinutes(itemBerita.isi_konten_berita),
        [itemBerita.isi_konten_berita]
    );
    const artikelHtml = useMemo(
        () => formatArticleContent(itemBerita.isi_konten_berita),
        [itemBerita.isi_konten_berita]
    );
    const daftarTerkait = Array.isArray(berita_terkait) ? berita_terkait : [];

    const handleShareLink = async () => {
        if (typeof window === 'undefined') return;
        const shareUrl = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: itemBerita.judul_berita,
                    url: shareUrl,
                });
                return;
            }
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 2200);
            }
        } catch {
            // Pengguna membatalkan dialog bagikan bawaan perangkat
        }
    };

    return (
        <PublicLayout title={itemBerita.judul_berita || 'Detail Berita'}>
            <article className="pt-10 pb-20 lg:pt-14 lg:pb-28 bg-white">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                    {/* Navigasi Atas & Breadcrumb */}
                    <ScrollReveal immediate variant="fade-in" delay={40}>
                        <div className="mb-6 sm:mb-8 pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <Link
                            href="/berita"
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 hover:text-[#4F6BED] transition"
                        >
                            <IconArrowLeft size={16} />
                            <span>Kembali ke Semua Berita</span>
                        </Link>

                        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
                            <Link href="/berita" className="hover:text-[#4F6BED] transition">
                                Berita &amp; Pengumuman
                            </Link>
                            <span>/</span>
                            <span className="text-[#4F6BED] font-medium truncate max-w-[220px]">
                                {kategori}
                            </span>
                        </div>
                        </div>
                    </ScrollReveal>

                    {/* Grid Editorial 12 Kolom (8 Artikel + 4 Sidebar Berita Terkait) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* KOLOM KIRI: KONTEN ARTIKEL UTAMA */}
                        <div className="lg:col-span-8 min-w-0">
                            {/* Meta Artikel */}
                            <ScrollReveal immediate variant="fade-up" delay={80}>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100">
                                        {kategori}
                                    </span>
                                    {tanggalTampil && (
                                        <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                            <IconCalendar size={15} className="text-[#4F6BED]" />
                                            {tanggalTampil}
                                        </span>
                                    )}
                                    <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                                        <IconClock size={15} className="text-[#4F6BED]" />
                                        {estimasiBaca} mnt baca
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleShareLink}
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-blue-100 text-[#4F6BED] text-xs font-semibold transition shrink-0"
                                >
                                    {copied ? (
                                        <>
                                            <IconCheck size={14} className="text-emerald-600" />
                                            <span className="text-emerald-600">Tautan Disalin</span>
                                        </>
                                    ) : (
                                        <>
                                            <IconShare2 size={14} />
                                            <span>Bagikan Artikel Ini</span>
                                        </>
                                    )}
                                </button>
                                </div>
                            </ScrollReveal>

                            {/* Judul Artikel */}
                            <h1 className="mt-4 text-2xl sm:text-3xl lg:text-[38px] font-bold text-[#252525] font-heading leading-tight break-words">
                                <SplitTextReveal immediate baseDelay={120}>
                                    {itemBerita.judul_berita}
                                </SplitTextReveal>
                            </h1>

                            {/* Gambar Sampul Utama */}
                            <ScrollReveal immediate variant="curtain-up" delay={180}>
                                <div className="mt-6 sm:mt-8 rounded-2xl sm:rounded-3xl overflow-hidden aspect-[16/9] bg-slate-100 border border-stroke-card shadow-xs">
                                    <ParallaxBox speed={0.08} className="w-full h-full">
                                        <img
                                            src={
                                                itemBerita.gambar_sampul_berita ||
                                                'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80'
                                            }
                                            alt={itemBerita.judul_berita || 'Berita SMK PGRI Gumelar'}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src =
                                                    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80';
                                            }}
                                        />
                                    </ParallaxBox>
                                </div>
                            </ScrollReveal>

                            {/* Isi Konten Artikel (Menggunakan styling .cms-rich-text di app.css) */}
                            <ScrollReveal variant="fade-up" delay={120}>
                                <div className="mt-8 sm:mt-10 text-sm sm:text-[15px] text-[#252525] leading-relaxed font-body break-words">
                                    {artikelHtml ? (
                                        <div
                                            className="cms-rich-text"
                                            dangerouslySetInnerHTML={{ __html: artikelHtml }}
                                        />
                                    ) : (
                                        <EmptyState
                                            compact
                                            title="Konten Berita Belum Tersedia"
                                            description="Isi artikel untuk berita ini sedang disiapkan dan akan segera diperbarui."
                                            className="rounded-2xl border border-slate-100 bg-slate-50/70"
                                        />
                                    )}
                                </div>
                            </ScrollReveal>
                        </div>

                        {/* KOLOM KANAN: SIDEBAR BERITA TERKAIT */}
                        <aside className="lg:col-span-4 lg:sticky lg:top-28 min-w-0">
                            <ScrollReveal immediate variant="fade-left" delay={200}>
                                <div className="bg-white border border-stroke-card rounded-3xl p-6 shadow-xs">
                                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                                    <h2 className="text-base sm:text-lg font-bold text-[#252525] font-heading">
                                        Berita Terkait Lainnya
                                    </h2>
                                    <Link
                                        href="/berita"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F6BED] hover:underline shrink-0"
                                    >
                                        <span>Semua</span>
                                        <IconArrowRight size={14} />
                                    </Link>
                                </div>

                                {daftarTerkait.length > 0 ? (
                                    <div className="mt-5 space-y-4 divide-y divide-slate-100">
                                        {daftarTerkait.map((item, idx) => (
                                            <ScrollReveal
                                                key={item.id || idx}
                                                variant="fade-up"
                                                immediate
                                                delay={240 + idx * 60}
                                                className={idx > 0 ? 'pt-4' : ''}
                                            >
                                                <Link
                                                    href={`/berita/${item.slug_berita || item.id}`}
                                                    className="group flex items-start gap-3.5"
                                                >
                                                <div className="w-24 sm:w-28 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0">
                                                    <img
                                                        src={
                                                            item.gambar_sampul_berita ||
                                                            'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80'
                                                        }
                                                        alt={item.judul_berita}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src =
                                                                'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80';
                                                        }}
                                                    />
                                                </div>

                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <span className="block text-[11px] font-semibold text-[#4F6BED] truncate">
                                                        {item.kategori_berita?.nama_kategori ||
                                                            'Berita Sekolah'}
                                                    </span>
                                                    <h3 className="text-xs sm:text-sm font-bold text-[#252525] font-heading leading-snug line-clamp-2 group-hover:text-[#4F6BED] transition-colors">
                                                        {item.judul_berita}
                                                    </h3>
                                                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                                                        <IconCalendar size={12} />
                                                        <span>
                                                            {formatTanggalIndo(item.tanggal_publikasi)}
                                                        </span>
                                                    </p>
                                                </div>
                                                </Link>
                                            </ScrollReveal>
                                        ))}
                                    </div>
                                ) : (
                                    <EmptyState
                                        compact
                                        title="Belum Ada Berita Terkait"
                                        description="Belum ada berita terkait lainnya yang diterbitkan saat ini."
                                        actionText="Lihat Indeks Berita"
                                        actionHref="/berita"
                                        actionVariant="outline"
                                    />
                                )}
                                </div>
                            </ScrollReveal>
                        </aside>
                    </div>
                </div>
            </article>
        </PublicLayout>
    );
}
