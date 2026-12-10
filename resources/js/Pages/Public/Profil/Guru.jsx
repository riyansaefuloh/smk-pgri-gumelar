import React, { useMemo, useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { renderHeroTitle } from '@/Utils/textHighlight';
import ScrollReveal, { SplitTextReveal, TiltCard } from '@/Components/Public/ScrollReveal';
import { IconSearch, IconUser, IconUsers, IconX } from '@tabler/icons-react';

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

function GuruCard({ guru }) {
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <article className="group relative aspect-[3/4] w-full rounded-3xl overflow-hidden bg-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.34)]">
            {guru.foto_profil && !imgFailed ? (
                <img
                    src={guru.foto_profil}
                    alt={guru.nama_lengkap_gelar}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover object-top transform-gpu group-hover:scale-105 transition-transform duration-300 ease-out"
                />
            ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-white/10 text-white/75 flex items-center justify-center">
                        <IconUser size={38} stroke={1.5} />
                    </div>
                </div>
            )}

            {/* Scrim Gelap Bawah agar Teks Terbaca Jelas di Atas Foto */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />

            {/* Jabatan, Nama, dan Mata Pelajaran di Atas Foto */}
            <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end gap-1">
                {guru.jabatan && (
                    <span className="font-badge inline-block w-fit px-3.5 py-1 mb-2 rounded-full text-xs font-medium bg-slate-950/75 text-[#93C5FD] border border-[#4F6DF5]/80">
                        {guru.jabatan}
                    </span>
                )}
                <h2 className="font-heading text-base sm:text-lg font-bold text-white leading-snug line-clamp-2">
                    {guru.nama_lengkap_gelar}
                </h2>
                {guru.mata_pelajaran && (
                    <p className="font-body text-xs sm:text-[13px] text-white/85 leading-snug line-clamp-2">
                        {guru.mata_pelajaran}
                    </p>
                )}
            </div>
        </article>
    );
}

export default function Guru({ gurus = [], header = null }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedJabatan, setSelectedJabatan] = useState('all');

    const daftarGuru = Array.isArray(gurus) ? gurus : [];

    const jabatanOptions = useMemo(() => {
        const unique = new Set();
        daftarGuru.forEach((item) => {
            if (item?.jabatan && String(item.jabatan).trim() !== '') {
                unique.add(String(item.jabatan).trim());
            }
        });
        return Array.from(unique);
    }, [daftarGuru]);

    const filteredGurus = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return daftarGuru.filter((item) => {
            const matchJabatan =
                selectedJabatan === 'all' ||
                (item.jabatan && String(item.jabatan).trim() === selectedJabatan);

            if (!matchJabatan) return false;
            if (!q) return true;

            return (
                (item.nama_lengkap_gelar && item.nama_lengkap_gelar.toLowerCase().includes(q)) ||
                (item.jabatan && item.jabatan.toLowerCase().includes(q)) ||
                (item.mata_pelajaran && item.mata_pelajaran.toLowerCase().includes(q))
            );
        });
    }, [daftarGuru, searchQuery, selectedJabatan]);

    const judulTampil =
        header?.judul_header ||
        header?.judul_halaman ||
        'Guru & {Tenaga Pengajar}';

    const subjudulTampil =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Mengenal jajaran pendidik dan tenaga kependidikan SMK PGRI Gumelar yang berdedikasi membimbing siswa menjadi generasi terampil dan berkarakter.';

    const hasActiveFilter = searchQuery.trim() !== '' || selectedJabatan !== 'all';

    return (
        <PublicLayout title="Guru & Tenaga Pengajar">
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
                                    'Tenaga Pengajar',
                                    'Tenaga Kependidikan',
                                    'Guru',
                                    'Pendidik',
                                ])}
                            </SplitTextReveal>
                        </h1>
                        <ScrollReveal variant="blur-up" immediate delay={180}>
                            <p className="font-body text-sm sm:text-base text-[#525252] max-w-2xl mx-auto leading-relaxed whitespace-pre-line">
                                {subjudulTampil}
                            </p>
                        </ScrollReveal>

                        {/* PENCARIAN & FILTER JABATAN */}
                        {daftarGuru.length > 0 && (
                            <ScrollReveal variant="fade-up" immediate delay={240} className="pt-5 space-y-4">
                                <div className="max-w-xl mx-auto flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-full border border-slate-200/90 shadow-xs focus-within:border-[#4F6DF5] focus-within:ring-2 focus-within:ring-[#4F6DF5]/20 transition-all">
                                    <IconSearch size={18} className="text-[#4F6DF5] shrink-0" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Cari nama guru, jabatan, atau mata pelajaran..."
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

                                {jabatanOptions.length > 1 && (
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedJabatan('all')}
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                selectedJabatan === 'all'
                                                    ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                    : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                            }`}
                                        >
                                            Semua ({daftarGuru.length})
                                        </button>
                                        {jabatanOptions.map((jabatan) => {
                                            const active = selectedJabatan === jabatan;
                                            return (
                                                <button
                                                    key={jabatan}
                                                    type="button"
                                                    onClick={() => setSelectedJabatan(jabatan)}
                                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium font-body transition-colors cursor-pointer ${
                                                        active
                                                            ? 'bg-[#4F6DF5] text-white shadow-xs'
                                                            : 'bg-[#F8FAFC] text-[#525252] border border-stroke-card hover:border-[#4F6DF5]/40 hover:text-[#4F6DF5]'
                                                    }`}
                                                >
                                                    {jabatan}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollReveal>
                        )}
                    </div>
                </section>

                {/* DAFTAR GURU & TENAGA PENGAJAR */}
                <section className="py-12 lg:py-16 bg-[#F8FAFC] border-t border-stroke-card">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        {daftarGuru.length === 0 ? (
                            <div className="max-w-3xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-12 text-center space-y-3">
                                <div className="w-16 h-16 mx-auto rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                    <IconUsers size={30} stroke={1.6} />
                                </div>
                                <h2 className="font-heading text-lg font-bold text-[#1f1f1f]">
                                    Data Guru &amp; Tenaga Pengajar Belum Tersedia
                                </h2>
                                <p className="font-body text-sm text-[#525252] max-w-md mx-auto leading-relaxed">
                                    Direktori pendidik dan staf SMK PGRI Gumelar dapat ditambahkan dan dikelola melalui Panel Admin CMS.
                                </p>
                            </div>
                        ) : filteredGurus.length === 0 ? (
                            <div className="max-w-xl mx-auto rounded-3xl border border-dashed border-stroke-card bg-white p-10 text-center space-y-3">
                                <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                    Tidak Ada Data yang Cocok
                                </p>
                                <p className="font-body text-sm text-[#525252]">
                                    Coba ubah kata kunci pencarian atau pilih kategori jabatan lain.
                                </p>
                                {hasActiveFilter && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery('');
                                            setSelectedJabatan('all');
                                        }}
                                        className="inline-flex items-center px-4 py-2 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Reset Filter
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                                {filteredGurus.map((guru, idx) => (
                                    <ScrollReveal
                                        key={guru.id || idx}
                                        variant="tilt-up"
                                        delay={(idx % 3) * 85}
                                        duration={750}
                                    >
                                        <TiltCard maxTilt={4}>
                                            <GuruCard guru={guru} />
                                        </TiltCard>
                                    </ScrollReveal>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
