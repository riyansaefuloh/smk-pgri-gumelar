import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, ParallaxBox, TiltCard, MagneticWrap } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import { IconArrowRight } from '@tabler/icons-react';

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

export default function Jurusan({ jurusan = [], header = null }) {
    const daftarJurusan = Array.isArray(jurusan) ? jurusan : [];

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Temukan {Minat} dan Kembangkan {Keahlianmu}';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'SMK PGRI Gumelar menghadirkan pembelajaran kejuruan yang berfokus pada pengembangan pengetahuan dan keterampilan sesuai bidang keahlian.';

    return (
        <PublicLayout title="Program Keahlian">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION - PRESISI FIGMA (Node 1979:1289) */}
                <section className="pt-14 pb-10 lg:pt-16 lg:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman)}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>
                </section>

                {/* SECTION DETAIL PROGRAM KEAHLIAN */}
                <section className="pb-24 lg:pb-32">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {daftarJurusan.length === 0 ? (
                            <EmptyState
                                title="Belum Ada Program Keahlian"
                                description="Daftar program keahlian dan kompetensi kejuruan SMK PGRI Gumelar sedang disusun dan akan segera diperbarui di sini."
                                actionText="Daftar Siswa Baru (SPMB)"
                                actionHref="/spmb"
                                actionVariant="dark"
                            />
                        ) : (
                            <div className="space-y-20">
                                {daftarJurusan.map((item, index) => {
                            const poinList = parseArrayJson(item.poin_kompetensi);

                            const namaTampil =
                                item.nama_program_keahlian?.replace(/\s*\([A-Z0-9]+\)$/i, '') ||
                                item.nama_program_keahlian;

                            return (
                                <div
                                    key={item.id || index}
                                    className="flex flex-col lg:flex-row items-stretch gap-8 lg:gap-12 xl:gap-20"
                                >
                                    {/* Kolom Visual (Kiri): Presisi Figma Node 2070:366 (Width: 500px, Height: 561px) */}
                                    <div className="w-full lg:w-[480px] xl:w-[500px] shrink-0">
                                        <ScrollReveal
                                            variant="curtain-up"
                                            immediate={index === 0}
                                            delay={index === 0 ? 180 : 60}
                                        >
                                            <TiltCard maxTilt={3.5}>
                                                <div className="relative w-full aspect-[500/561] lg:aspect-auto lg:h-[561px] rounded-[32px] overflow-hidden shadow-sm group">
                                                    <ParallaxBox speed={0.08} className="w-full h-full">
                                                        <img
                                                            src={item.foto_jurusan || 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80'}
                                                            alt={item.nama_program_keahlian}
                                                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.src =
                                                                    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80';
                                                            }}
                                                        />
                                                    </ParallaxBox>
                                                </div>
                                            </TiltCard>
                                        </ScrollReveal>
                                    </div>

                                    {/* Kolom Informasi (Kanan): Presisi Figma (Width: 700px, Height: 561px dari Judul s.d. CTA) */}
                                    <div className="flex-1 flex flex-col justify-between gap-6 lg:gap-0 py-0 lg:min-h-[561px]">
                                        <div>
                                            <h2 className="text-2xl sm:text-3xl lg:text-[28px] font-bold text-[#252525] font-heading leading-tight">
                                                <SplitTextReveal immediate={index === 0} baseDelay={index === 0 ? 200 : 80}>
                                                    {namaTampil}
                                                </SplitTextReveal>
                                            </h2>
                                            <ScrollReveal
                                                variant="fade-up"
                                                immediate={index === 0}
                                                delay={index === 0 ? 260 : 120}
                                            >
                                                <p className="text-sm sm:text-[15px] text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body">
                                                    {item.deskripsi_jurusan}
                                                </p>
                                            </ScrollReveal>
                                        </div>

                                        {/* 3 Poin Kompetensi Berbasis Nomor Lingkaran Presisi Figma */}
                                        {poinList.length > 0 && (
                                            <div className="space-y-4 pt-1">
                                                {poinList.map((poin, pIdx) => {
                                                    const judulPoin =
                                                        typeof poin === 'object' ? poin.judul : poin;
                                                    const deskPoin =
                                                        typeof poin === 'object' ? poin.deskripsi : null;

                                                    return (
                                                        <ScrollReveal
                                                            key={pIdx}
                                                            variant="fade-left"
                                                            immediate={index === 0}
                                                            delay={(index === 0 ? 280 : 100) + pIdx * 70}
                                                        >
                                                            <div className="flex items-start gap-4">
                                                                <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6BED] flex items-center justify-center shrink-0 mt-0.5 font-heading font-bold text-sm tracking-tight">
                                                                    {String(pIdx + 1).padStart(2, '0')}
                                                                </div>
                                                                <div className="text-sm">
                                                                    <h4 className="font-bold text-[#252525] font-heading text-sm sm:text-base leading-tight">
                                                                        {judulPoin}
                                                                    </h4>
                                                                    {deskPoin && (
                                                                        <p className="text-[rgba(37,37,37,0.7)] text-xs sm:text-[13px] mt-1 leading-relaxed font-body">
                                                                            {deskPoin}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </ScrollReveal>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* Prospek Karier */}
                                        {item.prospek_karier && (
                                            <ScrollReveal variant="fade-up" delay={180}>
                                                <div className="pt-1">
                                                    <h4 className="font-bold text-[#252525] text-sm sm:text-base font-heading">
                                                        Prospek Karier:
                                                    </h4>
                                                    <p className="text-xs sm:text-[13px] text-[rgba(37,37,37,0.7)] mt-1 leading-relaxed font-body">
                                                        {item.prospek_karier}
                                                    </p>
                                                </div>
                                            </ScrollReveal>
                                        )}

                                        {/* Tombol CTA Pelajari Lebih Lanjut Sejajar Batas Bawah Frame Foto */}
                                        <ScrollReveal variant="fade-up" delay={220}>
                                            <div className="pt-2">
                                                <MagneticWrap>
                                                    <Link
                                                        href="/spmb"
                                                        className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20 hover:shadow-lg transition-all"
                                                    >
                                                        <span>Pelajari Lebih Lanjut</span>
                                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                            <IconArrowRight size={15} stroke={2.4} />
                                                        </span>
                                                    </Link>
                                                </MagneticWrap>
                                            </div>
                                        </ScrollReveal>
                                    </div>
                                </div>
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
