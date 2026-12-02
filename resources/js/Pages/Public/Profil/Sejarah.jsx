import React, { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { IconBuilding, IconHistory } from '@tabler/icons-react';
import { renderHeroTitle } from '@/Utils/textHighlight';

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

export default function Sejarah({ sejarah, header }) {
    const [imgFailed, setImgFailed] = useState(false);

    const data = sejarah || {
        judul_sejarah: 'Dari Satu Atap Bersama, Menuju Gedung Sendiri',
        subjudul_sejarah: 'Perjalanan Kami',
        deskripsi_sejarah:
            'SMK PGRI Gumelar berdiri pada tahun 2014 di bawah naungan YPLP DM PGRI JT Kabupaten Banyumas, menempati satu gedung dan satu manajemen dengan SMA PGRI Gumelar. Peserta didiknya berasal dari berbagai SMP di sekitar kecamatan.\n\nSekolah kemudian tumbuh mandiri: manajemen terpisah pada 2018, gedung terpisah pada 2022, dan sejak 2026 kegiatan belajar berpusat di gedung baru di Plangon, Desa Cilangkap, lengkap dengan ruang praktik TSM sendiri.',
        foto_sekolah: '/images/sejarah-sekolah.jpg',
    };

    const judulTampil =
        header?.judul_halaman ||
        data.judul_sejarah ||
        'Dari Satu Atap Bersama, Menuju Gedung Sendiri';

    const eyebrowTampil =
        data.subjudul_sejarah && data.subjudul_sejarah.length <= 45
            ? data.subjudul_sejarah
            : 'Perjalanan Kami';

    const milestones = Array.isArray(data.daftar_milestone)
        ? data.daftar_milestone.filter(
              (item) => item && (item.tahun || item.judul || item.deskripsi)
          )
        : [];

    const judulMilestoneTampil =
        data.judul_milestone || 'Tonggak {Sejarah} Sekolah';

    return (
        <PublicLayout title="Sejarah Sekolah">
            {/* SEKSI UTAMA: SEJARAH SEKOLAH */}
            <section className="py-14 lg:py-20 bg-white">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                        {/* Kolom Kiri: Eyebrow, Judul, Deskripsi */}
                        <div className="lg:col-span-5 space-y-5">
                            <div className="space-y-3">
                                <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                    {eyebrowTampil}
                                </span>

                                <h1 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#1f1f1f] tracking-tight leading-[1.2]">
                                    {renderHighlightedTitle(judulTampil, [
                                        'Satu Atap',
                                        'Gedung Sendiri',
                                    ])}
                                </h1>
                            </div>

                            <div className="font-body text-sm sm:text-[15px] text-[#525252] leading-relaxed whitespace-pre-line">
                                {data.deskripsi_sejarah}
                            </div>
                        </div>

                        {/* Kolom Kanan: Foto Gedung / Sejarah Sekolah */}
                        <div className="lg:col-span-7">
                            <div className="rounded-2xl sm:rounded-3xl overflow-hidden bg-[#F8FAFC] h-[240px] sm:h-[340px] lg:h-[390px]">
                                {data.foto_sekolah && !imgFailed ? (
                                    <img
                                        src={data.foto_sekolah}
                                        alt={judulTampil}
                                        className="w-full h-full object-cover"
                                        onError={() => setImgFailed(true)}
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
                                        <div className="w-16 h-16 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center">
                                            <IconBuilding size={32} stroke={1.6} />
                                        </div>
                                        <p className="font-heading text-base font-bold text-[#1f1f1f]">
                                            SMK PGRI Gumelar
                                        </p>
                                        <p className="font-body text-xs text-[#525252]">
                                            Foto sejarah sekolah dapat diatur melalui Panel Admin CMS.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SEKSI MILESTONE PERJALANAN */}
            {milestones.length > 0 && (
                <section className="py-14 lg:py-20 bg-[#F8FAFC] border-t border-stroke-card">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        <div className="text-center space-y-3 mb-10">
                            <span className="font-badge inline-block text-xs font-medium text-[#4F6DF5]">
                                Jejak Langkah
                            </span>
                            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#1f1f1f] tracking-tight">
                                {renderHighlightedTitle(judulMilestoneTampil, ['Sejarah'])}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {milestones.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="bg-white rounded-2xl border border-stroke-card p-6 flex items-start gap-4"
                                >
                                    <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center shrink-0">
                                        <IconHistory size={20} stroke={1.8} />
                                    </div>
                                    <div className="space-y-1.5">
                                        {item.tahun && (
                                            <span className="font-number inline-block text-lg font-bold text-[#4F6DF5]">
                                                {item.tahun}
                                            </span>
                                        )}
                                        {item.judul && (
                                            <h3 className="font-heading text-base font-bold text-[#1f1f1f]">
                                                {item.judul}
                                            </h3>
                                        )}
                                        {item.deskripsi && (
                                            <p className="font-body text-sm text-[#525252] leading-relaxed">
                                                {item.deskripsi}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
