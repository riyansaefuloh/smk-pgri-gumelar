import React from 'react';
import { Link } from '@inertiajs/react';
import EmptyState from '@/Components/EmptyState';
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

export default function JurusanContent({
    jurusan = [],
    header = null,
    preview = false,
    isMobilePreview = false,
    onBackToEdit = null,
}) {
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
                    {renderHeroTitle(judulHalaman)}
                </h1>
                <p
                    className={`${
                        isMobilePreview ? 'text-xs' : 'text-sm sm:text-base'
                    } text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body whitespace-pre-line`}
                >
                    {subjudulHalaman}
                </p>
            </section>

            {/* SECTION DETAIL PROGRAM KEAHLIAN */}
            <section className={isMobilePreview ? 'pb-14' : 'pb-24 lg:pb-32'}>
                <div className={`max-w-screen-2xl mx-auto px-4 ${isMobilePreview ? '' : 'sm:px-6 lg:px-10'}`}>
                    {daftarJurusan.length === 0 ? (
                        <EmptyState
                            title="Belum Ada Program Keahlian"
                            description={
                                preview
                                    ? 'Daftar program keahlian akan tampil di halaman publik setelah data ditambahkan di Mode Edit.'
                                    : 'Daftar program keahlian dan kompetensi kejuruan SMK PGRI Gumelar sedang disusun dan akan segera diperbarui di sini.'
                            }
                            actionText={preview ? 'Kembali ke Mode Edit' : 'Daftar Siswa Baru (SPMB)'}
                            actionHref={preview ? undefined : '/spmb'}
                            onAction={preview ? onBackToEdit : undefined}
                            actionVariant="dark"
                        />
                    ) : (
                        <div className={isMobilePreview ? 'space-y-12' : 'space-y-20'}>
                            {daftarJurusan.map((item, index) => {
                                const poinList = parseArrayJson(item.poin_kompetensi);

                                const namaTampil =
                                    item.nama_program_keahlian?.replace(/\s*\([A-Z0-9]+\)$/i, '') ||
                                    item.nama_program_keahlian;

                                return (
                                    <div
                                        key={item.id || index}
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
                                            <div
                                                className={`relative w-full aspect-[500/561] ${
                                                    isMobilePreview ? 'rounded-[24px]' : 'lg:aspect-auto lg:h-[561px] rounded-[32px]'
                                                } overflow-hidden shadow-sm group`}
                                            >
                                                <img
                                                    src={
                                                        item.foto_jurusan ||
                                                        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80'
                                                    }
                                                    alt={item.nama_program_keahlian}
                                                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src =
                                                            'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80';
                                                    }}
                                                />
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
                                                    {namaTampil}
                                                </h2>
                                                {item.deskripsi_jurusan && (
                                                    <p className={`${isMobilePreview ? 'text-sm' : 'text-sm sm:text-[15px]'} text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body whitespace-pre-line`}>
                                                        {item.deskripsi_jurusan}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Poin Kompetensi Berbasis Nomor Lingkaran */}
                                            {poinList.length > 0 && (
                                                <div className="space-y-4 pt-1">
                                                    {poinList.map((poin, pIdx) => {
                                                        const judulPoin =
                                                            typeof poin === 'object' ? poin.judul : poin;
                                                        const deskPoin =
                                                            typeof poin === 'object' ? poin.deskripsi : null;

                                                        return (
                                                            <div
                                                                key={pIdx}
                                                                className="flex items-start gap-4"
                                                            >
                                                                <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#4F6BED] flex items-center justify-center shrink-0 mt-0.5 font-heading font-bold text-sm tracking-tight">
                                                                    {String(pIdx + 1).padStart(2, '0')}
                                                                </div>
                                                                <div className="text-sm">
                                                                    <h4 className={`font-bold text-[#252525] font-heading ${isMobilePreview ? 'text-sm' : 'text-sm sm:text-base'} leading-tight`}>
                                                                        {judulPoin}
                                                                    </h4>
                                                                    {deskPoin && (
                                                                        <p className={`text-[rgba(37,37,37,0.7)] ${isMobilePreview ? 'text-xs' : 'text-xs sm:text-[13px]'} mt-1 leading-relaxed font-body`}>
                                                                            {deskPoin}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {/* Prospek Karier */}
                                            {item.prospek_karier && (
                                                <div className="pt-1">
                                                    <h4 className={`font-bold text-[#252525] ${isMobilePreview ? 'text-sm' : 'text-sm sm:text-base'} font-heading`}>
                                                        Prospek Karier:
                                                    </h4>
                                                    <p className={`${isMobilePreview ? 'text-xs' : 'text-xs sm:text-[13px]'} text-[rgba(37,37,37,0.7)] mt-1 leading-relaxed font-body`}>
                                                        {item.prospek_karier}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Tombol CTA Pelajari Lebih Lanjut */}
                                            <div className="pt-2">
                                                {preview ? (
                                                    <span className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20">
                                                        <span>Pelajari Lebih Lanjut</span>
                                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                            <IconArrowRight size={15} stroke={2.4} />
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <Link
                                                        href="/spmb"
                                                        className="inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white text-sm font-semibold shadow-md shadow-[#4F6BED]/20 hover:shadow-lg transition-all"
                                                    >
                                                        <span>Pelajari Lebih Lanjut</span>
                                                        <span className="w-7 h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0">
                                                            <IconArrowRight size={15} stroke={2.4} />
                                                        </span>
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

