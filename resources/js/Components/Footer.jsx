import React, { useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    IconBrandFacebook,
    IconBrandInstagram,
    IconBrandTiktok,
    IconBrandYoutube,
    IconMail,
    IconPhone,
    IconSchool,
} from '@tabler/icons-react';

function extractMapEmbedUrl(rawEmbed) {
    const str = String(rawEmbed || '').trim();
    if (!str) {
        return 'https://www.google.com/maps?q=SMK+PGRI+Gumelar&output=embed';
    }
    if (str.startsWith('https://')) {
        return str;
    }
    const match = str.match(/src=["'](https:\/\/[^"']+)["']/i);
    return match ? match[1] : 'https://www.google.com/maps?q=SMK+PGRI+Gumelar&output=embed';
}

export default function Footer({ previewMobile = false }) {
    const { props } = usePage();
    const kontak = props.kontak_sekolah || {};
    const [logoFailed, setLogoFailed] = useState(false);

    const mapEmbedUrl = useMemo(
        () => extractMapEmbedUrl(kontak.embed_google_maps),
        [kontak.embed_google_maps]
    );

    const emailText = kontak.alamat_email || 'smkpgridm.gumelar@gmail.com';
    const phoneText = kontak.nomor_telepon || kontak.nomor_whatsapp || '(0281) 657xxxx';

    return (
        <footer className="relative overflow-hidden bg-white border-t border-slate-100 text-content-primary font-heading">
            {/* Latar Belakang Glow Lembut Biru-Lavender seperti Desain Referensi */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute -top-24 -left-24 w-96 h-72 rounded-full bg-[#4F6BED]/[0.08] blur-3xl" />
                <div className="absolute -top-24 -right-24 w-96 h-72 rounded-full bg-[#4F6BED]/[0.08] blur-3xl" />
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#EEF2FF]/60 to-transparent" />
            </div>

            <div className={`relative z-10 max-w-screen-2xl mx-auto px-4 ${previewMobile ? 'pt-10 pb-4' : 'sm:px-6 lg:px-10 pt-14 pb-4'}`}>
                <div className={`grid grid-cols-1 ${previewMobile ? 'gap-8 pb-8' : 'sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12'}`}>
                    {/* Kolom 1: Identitas Sekolah, Deskripsi & Sosial Media */}
                    <div className={`${previewMobile ? '' : 'sm:col-span-2 lg:col-span-5'} space-y-5`}>
                        <Link href="/" className="inline-flex items-center gap-3 group">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                                {!logoFailed ? (
                                    <img
                                        src="/images/logo-pgri.png"
                                        alt="Logo SMK PGRI Gumelar"
                                        className="w-full h-full object-contain"
                                        onError={() => setLogoFailed(true)}
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-xl bg-pub-primary text-white flex items-center justify-center shadow-xs">
                                        <IconSchool size={22} stroke={1.8} />
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-heading font-bold text-base sm:text-lg leading-tight tracking-tight text-content-primary">
                                    SMK PGRI Gumelar
                                </span>
                                <span className="font-heading text-xs font-normal text-content-secondary leading-tight">
                                    YPLP DM PGRI JT Cabang Banyumas
                                </span>
                            </div>
                        </Link>

                        <p className="text-xs sm:text-sm text-content-secondary leading-relaxed max-w-md font-normal">
                            SMK PGRI Gumelar merupakan sekolah kejuruan yang berkomitmen mencetak generasi muda yang unggul, kompeten, dan siap menghadapi dunia kerja melalui pendidikan berkualitas, keterampilan, serta pengembangan karakter.
                        </p>

                        <div className="pt-1 space-y-3">
                            <h4 className="font-badge text-xs font-semibold text-pub-primary">
                                Sosial Media
                            </h4>
                            <div className="flex items-center gap-3.5 text-content-primary">
                                {kontak.link_youtube && (
                                    <a
                                        href={kontak.link_youtube}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="YouTube"
                                        className="hover:text-pub-primary transition-colors"
                                    >
                                        <IconBrandYoutube size={20} stroke={1.9} />
                                    </a>
                                )}
                                {kontak.link_facebook && (
                                    <a
                                        href={kontak.link_facebook}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Facebook"
                                        className="hover:text-pub-primary transition-colors"
                                    >
                                        <IconBrandFacebook size={20} stroke={1.9} />
                                    </a>
                                )}
                                {kontak.link_instagram && (
                                    <a
                                        href={kontak.link_instagram}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Instagram"
                                        className="hover:text-pub-primary transition-colors"
                                    >
                                        <IconBrandInstagram size={20} stroke={1.9} />
                                    </a>
                                )}
                                {kontak.link_tiktok && (
                                    <a
                                        href={kontak.link_tiktok}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="TikTok"
                                        className="hover:text-pub-primary transition-colors"
                                    >
                                        <IconBrandTiktok size={20} stroke={1.9} />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Kolom 2: Tautan Cepat */}
                    <div className={`${previewMobile ? '' : 'lg:col-span-2 lg:text-right'} space-y-4`}>
                        <h4 className="font-badge text-xs font-semibold text-pub-primary">
                            Tautan Cepat
                        </h4>
                        <ul className="space-y-2.5 text-xs sm:text-sm font-normal text-content-secondary">
                            <li>
                                <Link href="/profil/tentang" className="hover:text-pub-primary transition-colors">
                                    Profil Sekolah
                                </Link>
                            </li>
                            <li>
                                <Link href="/spmb" className="hover:text-pub-primary transition-colors">
                                    SPMB
                                </Link>
                            </li>
                            <li>
                                <Link href="/jurusan" className="hover:text-pub-primary transition-colors">
                                    Program Keahlian
                                </Link>
                            </li>
                            <li>
                                <Link href="/berita" className="hover:text-pub-primary transition-colors">
                                    Berita Sekolah
                                </Link>
                            </li>
                            <li>
                                <Link href="/kalender" className="hover:text-pub-primary transition-colors">
                                    Kalender Akademik
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Kolom 3: Layanan */}
                    <div className={`${previewMobile ? '' : 'lg:col-span-2 lg:text-right'} space-y-4`}>
                        <h4 className="font-badge text-xs font-semibold text-pub-primary">
                            Layanan
                        </h4>
                        <ul className="space-y-2.5 text-xs sm:text-sm font-normal text-content-secondary">
                            <li>
                                <Link href="/tefa" className="hover:text-pub-primary transition-colors">
                                    Teaching Factory (TEFA)
                                </Link>
                            </li>
                            <li>
                                <Link href="/karya" className="hover:text-pub-primary transition-colors">
                                    Karya Siswa
                                </Link>
                            </li>
                            <li>
                                <Link href="/spmb/cek-status" className="hover:text-pub-primary transition-colors">
                                    Cek Status SPMB
                                </Link>
                            </li>
                            <li>
                                <Link href="/tracer-study" className="hover:text-pub-primary transition-colors">
                                    Tracer Study
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Kolom 4: Informasi Kontak & Peta */}
                    <div className={`${previewMobile ? '' : 'sm:col-span-2 lg:col-span-3 lg:text-right'} space-y-4`}>
                        <h4 className="font-badge text-xs font-semibold text-pub-primary">
                            Informasi Kontak
                        </h4>

                        <div className={`w-full max-w-[260px] h-28 rounded-xl overflow-hidden border border-stroke-card bg-surface-secondary shadow-xs ${previewMobile ? '' : 'lg:ml-auto'}`}>
                            <iframe
                                title="Lokasi SMK PGRI Gumelar"
                                src={mapEmbedUrl}
                                className="w-full h-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>

                        <div className="space-y-2.5 text-xs sm:text-sm text-content-secondary font-normal">
                            <a
                                href={`mailto:${emailText}`}
                                className={`flex items-center ${previewMobile ? '' : 'lg:justify-end'} gap-2.5 hover:text-pub-primary transition-colors group`}
                            >
                                <span className="truncate">{emailText}</span>
                                <span className="w-7 h-7 rounded-full bg-pub-soft text-pub-primary flex items-center justify-center shrink-0 group-hover:bg-pub-primary group-hover:text-white transition-colors">
                                    <IconMail size={14} stroke={2} />
                                </span>
                            </a>

                            <a
                                href={`tel:${phoneText.replace(/[^0-9+]/g, '')}`}
                                className={`flex items-center ${previewMobile ? '' : 'lg:justify-end'} gap-2.5 hover:text-pub-primary transition-colors group`}
                            >
                                <span>{phoneText}</span>
                                <span className="w-7 h-7 rounded-full bg-pub-soft text-pub-primary flex items-center justify-center shrink-0 group-hover:bg-pub-primary group-hover:text-white transition-colors">
                                    <IconPhone size={14} stroke={2} />
                                </span>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Baris Bawah: Copyright Rata Tengah */}
                <div className="pt-6 pb-4 border-t border-slate-200/80 text-center text-xs text-content-tertiary font-normal">
                    © {new Date().getFullYear()} SMK PGRI Gumelar. Seluruh hak cipta dilindungi.
                </div>
            </div>
        </footer>
    );
}
