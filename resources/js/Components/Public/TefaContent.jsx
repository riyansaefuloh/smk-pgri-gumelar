import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, {
    MagneticWrap,
    ParallaxBox,
    SplitTextReveal,
    TiltCard,
} from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import { IconArrowRight } from '@tabler/icons-react';

function buildWhatsAppUrl(rawWa, unitName) {
    const digits = String(rawWa || '').replace(/[^0-9]/g, '');
    if (!digits) return '';
    const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    const text = encodeURIComponent(
        `Halo admin ${unitName || 'TEFA SMK PGRI Gumelar'}, saya ingin menanyakan informasi layanan servis bengkel TEFA.`
    );
    return `https://wa.me/${normalized}?text=${text}`;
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

export default function TefaContent({
    bengkel = null,
    header = null,
    preview = false,
    isMobilePreview = false,
    onBackToEdit = null,
}) {
    const { props } = usePage();
    const kontak = props.kontak_sekolah || {};

    const daftarLayanan = parseArrayJson(bengkel?.daftar_layanan).filter(
        (item) => item && item.nama_layanan
    );

    const hasBengkelData = Boolean(
        bengkel &&
            (bengkel.nama_unit_bengkel?.trim() ||
                bengkel.deskripsi_bengkel?.trim() ||
                daftarLayanan.length > 0)
    );

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Mengenal {TEFA} (Teaching Factory)';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Teaching Factory (TEFA) merupakan konsep pembelajaran yang menggabungkan kegiatan belajar di sekolah dengan suasana dan standar kerja industri. Melalui konsep ini, siswa tidak hanya mempelajari teori di kelas, tetapi juga mendapatkan pengalaman praktik secara langsung.';

    const waUrl = buildWhatsAppUrl(
        kontak.nomor_whatsapp,
        bengkel?.nama_unit_bengkel
    );

    return (
        <div className={`bg-white ${preview ? '' : 'min-h-screen'}`}>
            {/* HERO TITLE SECTION */}
            <section
                className={`${
                    isMobilePreview
                        ? 'pt-10 pb-8 px-4'
                        : 'pt-14 pb-10 lg:pt-16 lg:pb-12 px-4 sm:px-6'
                } text-center max-w-4xl mx-auto`}
            >
                <h1
                    className={`${
                        isMobilePreview ? 'text-2xl' : 'text-3xl sm:text-4xl lg:text-[40px]'
                    } font-bold text-[#252525] leading-tight font-heading`}
                >
                    <SplitTextReveal immediate baseDelay={60} stagger={45}>
                        {renderHeroTitle(judulHalaman, ['TEFA', 'Teaching Factory'])}
                    </SplitTextReveal>
                </h1>
                <ScrollReveal variant="blur-up" delay={150} immediate>
                    <p
                        className={`${
                            isMobilePreview ? 'text-xs' : 'text-sm sm:text-base'
                        } text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body whitespace-pre-line`}
                    >
                        {subjudulHalaman}
                    </p>
                </ScrollReveal>
            </section>

            {/* SECTION PROFIL & LAYANAN BENGKEL TEFA */}
            <section className={isMobilePreview ? 'pb-14' : 'pb-24 lg:pb-32'}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    {!hasBengkelData ? (
                        <EmptyState
                            title="Profil Teaching Factory Belum Tersedia"
                            description={
                                preview
                                    ? 'Isi profil unit bengkel dan layanan servis di Mode Edit agar tampil di halaman publik TEFA.'
                                    : 'Informasi unit bengkel dan layanan servis Teaching Factory (TEFA) SMK PGRI Gumelar sedang disiapkan dan akan segera dipublikasikan di sini.'
                            }
                            actionText={preview ? 'Kembali ke Mode Edit' : 'Lihat Program Keahlian'}
                            actionHref={preview ? undefined : '/jurusan'}
                            onAction={preview ? onBackToEdit : undefined}
                            actionVariant="dark"
                        />
                    ) : (
                        <div
                            className={`flex flex-col items-stretch gap-8 ${
                                isMobilePreview ? '' : 'lg:flex-row lg:gap-12 xl:gap-20'
                            }`}
                        >
                            {/* Kolom Visual (Kiri) */}
                            <div
                                className={`w-full shrink-0 ${
                                    isMobilePreview ? '' : 'lg:w-[480px] xl:w-[500px]'
                                }`}
                            >
                                <div className={isMobilePreview ? '' : 'lg:sticky lg:top-28'}>
                                    <ScrollReveal variant="tilt-up" delay={120} immediate>
                                        <TiltCard
                                            maxTilt={4}
                                            className={isMobilePreview ? 'rounded-[24px]' : 'rounded-[32px]'}
                                        >
                                            <div
                                                className={`relative w-full aspect-[500/561] ${
                                                    isMobilePreview ? 'rounded-[24px]' : 'lg:aspect-auto lg:h-[561px] rounded-[32px]'
                                                } overflow-hidden shadow-sm group bg-slate-100`}
                                            >
                                                <ParallaxBox speed={0.08} className="w-full h-full">
                                                    <img
                                                        src={
                                                            bengkel.foto_bengkel ||
                                                            'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80'
                                                        }
                                                        alt={
                                                            bengkel.nama_unit_bengkel ||
                                                            'Bengkel TEFA SMK PGRI Gumelar'
                                                        }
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
                            </div>

                            {/* Kolom Informasi (Kanan) */}
                            <div
                                className={`flex-1 flex flex-col justify-between gap-6 py-0 ${
                                    isMobilePreview ? '' : 'lg:gap-0 lg:min-h-[561px]'
                                }`}
                            >
                                <div>
                                    <h2
                                        className={`${
                                            isMobilePreview
                                                ? 'text-xl'
                                                : 'text-2xl sm:text-3xl lg:text-[28px]'
                                        } font-bold text-[#252525] font-heading leading-tight`}
                                    >
                                        <SplitTextReveal baseDelay={100} stagger={40}>
                                            {bengkel.nama_unit_bengkel || 'TEFA Automotive Service'}
                                        </SplitTextReveal>
                                    </h2>
                                    {bengkel.deskripsi_bengkel && (
                                        <ScrollReveal variant="fade-up" delay={160}>
                                            <p className={`${isMobilePreview ? 'text-sm' : 'text-sm sm:text-[15px]'} text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body whitespace-pre-line`}>
                                                {bengkel.deskripsi_bengkel}
                                            </p>
                                        </ScrollReveal>
                                    )}
                                </div>

                                {daftarLayanan.length > 0 && (
                                    <div className="space-y-4 pt-1">
                                        <ScrollReveal variant="fade-up" delay={120}>
                                            <h3 className={`font-bold text-[#252525] ${isMobilePreview ? 'text-sm' : 'text-sm sm:text-base'} font-heading`}>
                                                Daftar Layanan:
                                            </h3>
                                        </ScrollReveal>
                                        <div className="space-y-4">
                                            {daftarLayanan.map((layanan, lIdx) => (
                                                <ScrollReveal
                                                    key={lIdx}
                                                    variant="fade-left"
                                                    delay={100 + lIdx * 70}
                                                    className="flex items-start gap-4"
                                                >
                                                    <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6BED] flex items-center justify-center shrink-0 mt-0.5 font-heading font-bold text-sm tracking-tight">
                                                        {String(lIdx + 1).padStart(2, '0')}
                                                    </div>
                                                    <div className="text-sm min-w-0">
                                                        <h4 className={`font-bold text-[#252525] font-heading ${isMobilePreview ? 'text-sm' : 'text-sm sm:text-base'} leading-tight`}>
                                                            {layanan.nama_layanan}
                                                        </h4>
                                                        {layanan.deskripsi_layanan && (
                                                            <p className={`text-[rgba(37,37,37,0.7)] ${isMobilePreview ? 'text-xs' : 'text-xs sm:text-[13px]'} mt-1 leading-relaxed font-body`}>
                                                                {layanan.deskripsi_layanan}
                                                            </p>
                                                        )}
                                                    </div>
                                                </ScrollReveal>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {bengkel.jadwal_operasional && (
                                    <ScrollReveal variant="fade-up" delay={140} className="pt-1">
                                        <h4 className="font-bold text-[#252525] text-sm sm:text-base font-heading">
                                            Jadwal Operasional:
                                        </h4>
                                        <p className="text-xs sm:text-[13px] text-[rgba(37,37,37,0.7)] mt-1 leading-relaxed font-body">
                                            {bengkel.jadwal_operasional}
                                        </p>
                                    </ScrollReveal>
                                )}

                                <ScrollReveal variant="fade-up" delay={180} className="pt-2">
                                    {preview ? (
                                        <span className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20">
                                            <span>Hubungi Kami</span>
                                            <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                <IconArrowRight size={15} stroke={2.4} />
                                            </span>
                                        </span>
                                    ) : waUrl ? (
                                        <MagneticWrap strength={0.2}>
                                            <a
                                                href={waUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20 hover:shadow-lg transition-all"
                                            >
                                                <span>Hubungi Kami</span>
                                                <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                    <IconArrowRight size={15} stroke={2.4} />
                                                </span>
                                            </a>
                                        </MagneticWrap>
                                    ) : (
                                        <MagneticWrap strength={0.2}>
                                            <Link
                                                href="/profil/tentang"
                                                className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20 hover:shadow-lg transition-all"
                                            >
                                                <span>Hubungi Kami</span>
                                                <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                    <IconArrowRight size={15} stroke={2.4} />
                                                </span>
                                            </Link>
                                        </MagneticWrap>
                                    )}
                                </ScrollReveal>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

