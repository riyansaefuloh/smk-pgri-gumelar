import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Link } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconArrowRight,
    IconCalendar,
    IconCheck,
    IconChevronDown,
    IconChevronUp,
    IconCopy,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconExternalLink,
    IconFileSpreadsheet,
    IconId,
    IconMapPin,
    IconNews,
    IconPlus,
    IconUpload,
    IconUserCheck,
    IconUsers,
} from '@tabler/icons-react';

const STATUS_BADGE_MAP = {
    menunggu_verifikasi: {
        label: 'Menunggu',
        className: 'bg-[#fff9eb] text-[#855f00] border border-[#fde68a]',
    },
    perlu_perbaikan: {
        label: 'Perlu Perbaikan',
        className: 'bg-[#fff9eb] text-[#855f00] border border-[#fde68a]',
    },
    berkas_lengkap: {
        label: 'Berkas Lengkap',
        className: 'bg-[#ecf3fe] text-[#0049b8] border border-[#dceafe]',
    },
    diterima: {
        label: 'Diterima',
        className: 'bg-[#edfded] text-[#288034] border border-[#bbf7d0]',
    },
    ditolak: {
        label: 'Ditolak',
        className: 'bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]',
    },
};

const ALUMNI_BAR_COLORS = {
    Bekerja: '#0968F6',
    Wirausaha: '#D99A27',
    Kuliah: '#0284C7',
    'Mencari Kerja': '#94A3B8',
};

const READINESS_STYLES = {
    complete: {
        dot: 'bg-[#288034]',
        badge: 'bg-[#edfded] text-[#288034] border border-[#bbf7d0]',
        label: 'Lengkap',
    },
    partial: {
        dot: 'bg-[#d99a27]',
        badge: 'bg-[#fff9eb] text-[#855f00] border border-[#fde68a]',
        label: 'Sebagian',
    },
    empty: {
        dot: 'bg-[#cbd5e1]',
        badge: 'bg-[#f1f5f9] text-[#525252] border border-[#e2e8f0]',
        label: 'Kosong',
    },
};

export default function Dashboard({
    activeGelombang = null,
    kpis = {},
    actionItems = [],
    recentPendaftars = [],
    alumniDistribution = [],
    activePasskey = null,
    recentBeritas = [],
    upcomingAgendas = [],
    readinessPillars = [],
    analytics = {},
}) {
    const [pubTab, setPubTab] = useState('berita');
    const [copiedKey, setCopiedKey] = useState(null);

    const completedPillars = readinessPillars.filter((p) => p.status === 'complete').length;
    const allPillarsComplete = readinessPillars.length > 0 && completedPillars === readinessPillars.length;
    const [readinessExpanded, setReadinessExpanded] = useState(!allPillarsComplete);

    const handleCopyPath = (key, path) => {
        const fullUrl = `${window.location.origin}${path}`;
        if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(fullUrl).then(() => {
                setCopiedKey(key);
                setTimeout(() => setCopiedKey(null), 2000);
            });
        }
    };

    const spmbTotal = kpis.spmb_total ?? 0;
    const spmbPending = kpis.spmb_pending ?? 0;
    const alumniTotal = kpis.alumni_total ?? 0;
    const testimoniApproved = kpis.testimoni_approved ?? 0;
    const testimoniPending = kpis.testimoni_pending ?? 0;
    const beritaPublished = kpis.berita_published ?? 0;
    const unduhanTotal = kpis.unduhan_total ?? 0;
    const guruTotal = kpis.guru_total ?? 0;
    const mitraTotal = kpis.mitra_total ?? 0;
    const lokerAktif = kpis.loker_aktif ?? 0;

    const totalTayangan = analytics.total_tayangan ?? 0;
    const pengunjungUnik = analytics.pengunjung_unik ?? 0;
    const tayanganHariIni = analytics.tayangan_hari_ini ?? 0;
    const mobilePercent = analytics.mobile_percent ?? 0;
    const desktopPercent = analytics.desktop_percent ?? 0;
    const topPages = analytics.top_pages ?? [];
    const funnel = analytics.funnel ?? {};
    const spmbFormVisitors = funnel.spmb_form_visitors ?? 0;
    const spmbSubmitted = funnel.spmb_submitted ?? 0;
    const spmbConversionPct = funnel.spmb_conversion_pct ?? null;

    const kpiCards = [
        {
            title: 'Pendaftar SPMB',
            value: spmbTotal,
            unit: 'Calon Siswa',
            subtext:
                spmbPending > 0
                    ? `${spmbPending} menunggu verifikasi berkas`
                    : spmbTotal > 0
                        ? 'Semua pendaftar sudah terverifikasi'
                        : 'Belum ada pendaftar masuk',
            subTone: spmbPending > 0 ? 'text-[#855f00]' : spmbTotal > 0 ? 'text-[#288034]' : 'text-[#737373]',
            dotTone: spmbPending > 0 ? 'bg-[#d99a27]' : spmbTotal > 0 ? 'bg-[#288034]' : 'bg-[#cbd5e1]',
            icon: IconId,
            iconBg: 'bg-[#ecf3fe] text-[#0968f6]',
            href: '/admin/spmb-pendaftar',
        },
        {
            title: 'Tracer Study Alumni',
            value: alumniTotal,
            unit: 'Alumni',
            subtext:
                testimoniPending > 0
                    ? `${testimoniPending} testimoni menunggu kurasi`
                    : `${testimoniApproved} testimoni tayang di beranda`,
            subTone: testimoniPending > 0 ? 'text-[#855f00]' : testimoniApproved > 0 ? 'text-[#288034]' : 'text-[#737373]',
            dotTone: testimoniPending > 0 ? 'bg-[#d99a27]' : testimoniApproved > 0 ? 'bg-[#288034]' : 'bg-[#cbd5e1]',
            icon: IconUserCheck,
            iconBg: 'bg-[#edfded] text-[#288034]',
            href: '/admin/alumni-tracer',
        },
        {
            title: 'Warta & Publikasi',
            value: beritaPublished,
            unit: 'Berita',
            subtext: `${unduhanTotal} berkas unduhan publik`,
            subTone: 'text-[#525252]',
            dotTone: null,
            icon: IconNews,
            iconBg: 'bg-[#fff9eb] text-[#855f00]',
            href: '/admin/berita',
        },
        {
            title: 'SDM & Mitra Industri',
            value: guruTotal,
            unit: 'Guru & GTK',
            subtext: `${mitraTotal} Mitra DUDI • ${lokerAktif} Loker aktif`,
            subTone: 'text-[#525252]',
            dotTone: null,
            icon: IconUsers,
            iconBg: 'bg-[#f1f5f9] text-[#334155]',
            href: '/admin/guru',
        },
    ];

    const headerActions = activeGelombang ? (
        <Link
            href="/admin/spmb-gelombang"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#edfded] border border-[#bbf7d0] text-xs font-semibold text-[#288034] hover:bg-[#dcfce7] transition-colors"
        >
            <span className="w-2 h-2 rounded-full bg-[#288034]" />
            <span>
                SPMB {activeGelombang.tahun_ajaran} • {activeGelombang.nama} Aktif
            </span>
        </Link>
    ) : (
        <Link
            href="/admin/spmb-gelombang"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#e2e8f0] text-xs font-medium text-[#525252] hover:border-[#0968f6] transition-colors"
        >
            <IconCalendar size={14} className="text-[#737373]" />
            <span>Belum Ada Gelombang SPMB Aktif</span>
        </Link>
    );

    return (
        <AdminLayout
            title="Dashboard"
            subtitle="Ringkasan operasional website dan layanan digital SMK PGRI Gumelar."
            headerActions={headerActions}
        >
            <div className="space-y-5">
                {/* 1. BARIS 4 KARTU METRIK KPI REAL-TIME */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {kpiCards.map((card, idx) => {
                        const IconComp = card.icon;
                        return (
                            <Link
                                key={idx}
                                href={card.href}
                                className="bg-white rounded-2xl border border-[#e2e8f0] p-5 shadow-xs hover:border-[#0968f6] hover:shadow-sm transition-all group flex flex-col justify-between gap-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-[#525252]">
                                        {card.title}
                                    </span>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
                                        <IconComp size={18} />
                                    </div>
                                </div>

                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-3xl font-bold text-[#1f1f1f] tracking-tight group-hover:text-[#0968f6] transition-colors">
                                        {card.value}
                                    </span>
                                    <span className="text-xs font-medium text-[#737373]">
                                        {card.unit}
                                    </span>
                                </div>

                                <div className={`text-xs font-medium flex items-center gap-1.5 ${card.subTone}`}>
                                    {card.dotTone && (
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${card.dotTone}`} />
                                    )}
                                    <span className="truncate">{card.subtext}</span>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* 2. BANNER KONDISIONAL: PERINGATAN OPERASIONAL PRODUKSI (RINGKAS 1 BARIS) */}
                {actionItems.length > 0 && (
                    <div className="bg-[#fff9eb] border border-[#fde68a] rounded-xl px-4 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#855f00] shrink-0">
                            <IconAlertCircle size={17} className="shrink-0 text-[#d99a27]" />
                            <span>Perlu Tindak Lanjut:</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {actionItems.map((item, idx) => (
                                <Link
                                    key={idx}
                                    href={item.href}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#f3d27a] text-xs font-semibold text-[#855f00] hover:bg-[#fef3c7] transition-colors whitespace-nowrap"
                                >
                                    <span>{item.label}</span>
                                    <IconArrowRight size={13} />
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. AREA KERJA UTAMA 2 KOLOM (8 : 4) — 2 KARTU ATAS NATURAL, 2 KARTU BAWAH RATA DASAR */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* KOLOM KIRI (8 COL): PENDAFTAR SPMB TERBARU + PUBLIKASI & AGENDA */}
                    <div className="lg:col-span-8 flex flex-col gap-5">
                        {/* 3A. Pendaftar SPMB Terbaru (Tinggi Natural) */}
                        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                            <div className="px-5 py-4 border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-bold text-[#1f1f1f]">
                                        Pendaftar SPMB Terbaru
                                    </h2>
                                    <p className="text-xs text-[#737373] mt-0.5">
                                        Calon siswa baru yang mendaftar melalui formulir online sekolah
                                    </p>
                                </div>

                                <div className="flex items-center gap-2.5 shrink-0">
                                    {spmbTotal > 0 && (
                                        <a
                                            href="/admin/spmb-pendaftar/export"
                                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white border border-[#d0d5dd] text-xs font-semibold text-[#1f1f1f] hover:bg-[#f2f4f7] transition-colors"
                                        >
                                            <IconFileSpreadsheet size={15} className="text-[#288034]" />
                                            <span>Ekspor Excel</span>
                                        </a>
                                    )}
                                    <Link
                                        href="/admin/spmb-pendaftar"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0968f6] hover:text-[#0049b8]"
                                    >
                                        <span>Lihat Semua</span>
                                        <IconArrowRight size={14} />
                                    </Link>
                                </div>
                            </div>

                            {recentPendaftars.length > 0 ? (
                                <>
                                    {/* Desktop Table */}
                                    <div className="hidden sm:block overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-[#f8fafc] border-b border-[#e2e8f0] text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                                                    <th className="px-5 py-3">Calon Siswa</th>
                                                    <th className="px-4 py-3">Gelombang</th>
                                                    <th className="px-4 py-3">Tanggal</th>
                                                    <th className="px-5 py-3 text-right">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#f1f5f9]">
                                                {recentPendaftars.map((row) => {
                                                    const badge = STATUS_BADGE_MAP[row.status_pendaftaran] || {
                                                        label: row.status_pendaftaran || 'Menunggu',
                                                        className: 'bg-[#f1f5f9] text-[#525252] border border-[#e2e8f0]',
                                                    };
                                                    return (
                                                        <tr
                                                            key={row.id}
                                                            className="hover:bg-[#ecf3fe]/45 transition-colors"
                                                        >
                                                            <td className="px-5 py-3.5">
                                                                <Link
                                                                    href="/admin/spmb-pendaftar"
                                                                    className="block group"
                                                                >
                                                                    <div className="text-sm font-semibold text-[#1f1f1f] group-hover:text-[#0968f6] transition-colors">
                                                                        {row.nama_lengkap_siswa}
                                                                    </div>
                                                                    <div className="text-xs text-[#737373] mt-0.5">
                                                                        {row.nomor_registrasi} • {row.asal_sekolah_smp || '-'}
                                                                    </div>
                                                                </Link>
                                                            </td>
                                                            <td className="px-4 py-3.5 text-xs font-medium text-[#525252] whitespace-nowrap">
                                                                {row.nama_gelombang}
                                                            </td>
                                                            <td className="px-4 py-3.5 text-xs text-[#525252] whitespace-nowrap">
                                                                {row.tanggal_daftar}
                                                            </td>
                                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.className}`}>
                                                                    {badge.label}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Mobile Compact Card List */}
                                    <div className="sm:hidden divide-y divide-[#f1f5f9]">
                                        {recentPendaftars.map((row) => {
                                            const badge = STATUS_BADGE_MAP[row.status_pendaftaran] || {
                                                label: row.status_pendaftaran || 'Menunggu',
                                                className: 'bg-[#f1f5f9] text-[#525252] border border-[#e2e8f0]',
                                            };
                                            return (
                                                <Link
                                                    key={row.id}
                                                    href="/admin/spmb-pendaftar"
                                                    className="block px-4 py-3.5 hover:bg-[#ecf3fe]/40 transition-colors"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <div className="text-sm font-semibold text-[#1f1f1f]">
                                                                {row.nama_lengkap_siswa}
                                                            </div>
                                                            <div className="text-xs text-[#737373] mt-0.5">
                                                                {row.asal_sekolah_smp || '-'} • {row.tanggal_daftar}
                                                            </div>
                                                        </div>
                                                        <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${badge.className}`}>
                                                            {badge.label}
                                                        </span>
                                                    </div>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                </>
                            ) : (
                                /* Smart Day-1 Empty State */
                                <div className="px-5 py-8 text-center">
                                    <p className="text-sm font-semibold text-[#1f1f1f]">
                                        Belum ada pendaftar SPMB yang masuk
                                    </p>
                                    <p className="text-xs text-[#737373] mt-1 max-w-md mx-auto">
                                        Bagikan tautan formulir pendaftaran online ke calon siswa, wali murid, atau media sosial sekolah untuk mulai menerima pendaftaran.
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyPath('spmb', '/spmb/daftar')}
                                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0968f6] hover:bg-[#0049b8] text-white text-xs font-semibold transition-colors cursor-pointer"
                                        >
                                            {copiedKey === 'spmb' ? <IconCheck size={14} /> : <IconCopy size={14} />}
                                            <span>{copiedKey === 'spmb' ? 'Tautan Disalin!' : 'Salin Link Formulir SPMB'}</span>
                                        </button>
                                        <Link
                                            href="/admin/spmb-halaman"
                                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-[#d0d5dd] text-xs font-semibold text-[#1f1f1f] hover:bg-[#f2f4f7] transition-colors"
                                        >
                                            <span>Atur Halaman SPMB</span>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 3B. Publikasi & Agenda Sekolah (Flex-1 agar rata bawah dengan Kesiapan Konten) */}
                        <div className="flex-1 bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden flex flex-col">
                            <div className="px-5 py-4 border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-bold text-[#1f1f1f]">
                                        Publikasi &amp; Agenda Sekolah
                                    </h2>
                                    <p className="text-xs text-[#737373] mt-0.5">
                                        Pantau warta berita terbaru dan jadwal kalender akademik
                                    </p>
                                </div>

                                {/* Segmented Tab */}
                                <div className="inline-flex p-1 rounded-lg bg-[#f2f4f7] border border-[#e2e8f0] self-start sm:self-auto shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setPubTab('berita')}
                                        className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                                            pubTab === 'berita'
                                                ? 'bg-white text-[#0049b8] shadow-xs border border-[#dceafe]'
                                                : 'text-[#525252] hover:text-[#1f1f1f]'
                                        }`}
                                    >
                                        Berita Terbaru ({recentBeritas.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPubTab('agenda')}
                                        className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                                            pubTab === 'agenda'
                                                ? 'bg-white text-[#0049b8] shadow-xs border border-[#dceafe]'
                                                : 'text-[#525252] hover:text-[#1f1f1f]'
                                        }`}
                                    >
                                        Agenda Terdekat ({upcomingAgendas.length})
                                    </button>
                                </div>
                            </div>

                            {/* Tab Body */}
                            <div className="flex-1 flex flex-col">
                                {pubTab === 'berita' ? (
                                    recentBeritas.length > 0 ? (
                                        <div className="divide-y divide-[#f1f5f9]">
                                            {recentBeritas.map((b) => (
                                                <Link
                                                    key={b.id}
                                                    href={`/admin/berita/${b.id}/edit`}
                                                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#ecf3fe]/40 transition-colors group"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-[#1f1f1f] group-hover:text-[#0968f6] truncate transition-colors">
                                                            {b.judul}
                                                        </div>
                                                        <div className="text-xs text-[#737373] mt-0.5">
                                                            Dipublikasikan {b.tanggal}
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                                            b.status_publikasi
                                                                ? 'bg-[#edfded] text-[#288034] border border-[#bbf7d0]'
                                                                : 'bg-[#f1f5f9] text-[#525252] border border-[#e2e8f0]'
                                                        }`}
                                                    >
                                                        {b.status_publikasi ? 'Terbit' : 'Draf'}
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex-1 px-5 py-8 flex items-center justify-center text-center text-xs text-[#737373]">
                                            Belum ada berita sekolah yang dipublikasikan.
                                        </div>
                                    )
                                ) : upcomingAgendas.length > 0 ? (
                                    <div className="divide-y divide-[#f1f5f9]">
                                        {upcomingAgendas.map((a) => (
                                            <Link
                                                key={a.id}
                                                href="/admin/kalender-akademik"
                                                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#ecf3fe]/40 transition-colors group"
                                            >
                                                <div className="min-w-0">
                                                    <div className="text-sm font-semibold text-[#1f1f1f] group-hover:text-[#0968f6] truncate transition-colors">
                                                        {a.nama}
                                                    </div>
                                                    <div className="text-xs text-[#737373] mt-0.5 inline-flex items-center gap-1">
                                                        <IconMapPin size={12} />
                                                        <span className="truncate">{a.lokasi}</span>
                                                    </div>
                                                </div>
                                                <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#ecf3fe] text-[#0049b8] border border-[#dceafe] text-[11px] font-semibold">
                                                    {a.tanggal}
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex-1 px-5 py-8 flex items-center justify-center text-center text-xs text-[#737373]">
                                        Belum ada jadwal agenda pada Kalender Akademik.
                                    </div>
                                )}
                            </div>

                            {/* Footer Strip: 3 Aksi Cepat (terkunci rapi di dasar kartu) */}
                            <div className="px-5 py-3 bg-[#fafbfd] border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-2 mt-auto">
                                <span className="text-xs font-medium text-[#737373]">Aksi Cepat:</span>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                        href="/admin/berita/create"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0968f6] hover:bg-[#0049b8] text-white text-xs font-semibold transition-colors"
                                    >
                                        <IconPlus size={13} />
                                        <span>Tulis Berita</span>
                                    </Link>
                                    <Link
                                        href="/admin/kalender-akademik"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#d0d5dd] text-xs font-semibold text-[#1f1f1f] hover:bg-[#f2f4f7] transition-colors"
                                    >
                                        <IconCalendar size={13} className="text-[#0968f6]" />
                                        <span>Tambah Agenda</span>
                                    </Link>
                                    <Link
                                        href="/admin/unduhan"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#d0d5dd] text-xs font-semibold text-[#1f1f1f] hover:bg-[#f2f4f7] transition-colors"
                                    >
                                        <IconUpload size={13} className="text-[#0968f6]" />
                                        <span>Upload Unduhan</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* KOLOM KANAN (4 COL): SEBARAN ALUMNI + KESIAPAN KONTEN */}
                    <div className="lg:col-span-4 flex flex-col gap-5">
                        {/* 3C. Sebaran Status Alumni (Tinggi Natural) */}
                        <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                            <div className="px-5 py-4 border-b border-[#e2e8f0]">
                                <h2 className="text-sm font-bold text-[#1f1f1f]">
                                    Sebaran Status Alumni
                                </h2>
                                <p className="text-xs text-[#737373] mt-0.5">
                                    Rekap Tracer Study pendukung akreditasi
                                </p>
                            </div>

                            {alumniTotal > 0 ? (
                                <div className="p-5 space-y-3.5">
                                    {alumniDistribution.map((item) => (
                                        <div key={item.label}>
                                            <div className="flex items-center justify-between text-xs mb-1.5">
                                                <span className="font-medium text-[#1f1f1f]">
                                                    {item.label}
                                                </span>
                                                <span className="font-semibold text-[#1f1f1f]">
                                                    {item.count} alumni ({item.percent}%)
                                                </span>
                                            </div>
                                            <div className="h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${item.percent}%`,
                                                        backgroundColor: ALUMNI_BAR_COLORS[item.label] || '#0968F6',
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                /* Smart Day-1 Empty State Tracer */
                                <div className="p-5 text-center space-y-3">
                                    <p className="text-xs font-semibold text-[#1f1f1f]">
                                        Belum ada responden Tracer Study
                                    </p>
                                    <p className="text-xs text-[#737373] leading-relaxed">
                                        Bagikan tautan Tracer Study ke grup WhatsApp alumni
                                        {activePasskey ? (
                                            <>
                                                {' '}dengan kode akses{' '}
                                                <strong className="font-mono text-[#0049b8] bg-[#ecf3fe] px-1.5 py-0.5 rounded">
                                                    {activePasskey}
                                                </strong>
                                            </>
                                        ) : null}.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => handleCopyPath('tracer', '/tracer-study')}
                                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#ecf3fe] hover:bg-[#dceafe] text-[#0049b8] text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        {copiedKey === 'tracer' ? <IconCheck size={14} /> : <IconCopy size={14} />}
                                        <span>{copiedKey === 'tracer' ? 'Tautan Disalin!' : 'Salin Link Tracer Study'}</span>
                                    </button>
                                </div>
                            )}

                            <div className="px-5 py-3 bg-[#fafbfd] border-t border-[#e2e8f0] flex items-center justify-between text-xs">
                                <span className="text-[#525252]">Total {alumniTotal} alumni terdata</span>
                                <Link
                                    href="/admin/alumni-tracer"
                                    className="font-semibold text-[#0968f6] hover:text-[#0049b8] inline-flex items-center gap-1"
                                >
                                    <span>Rekap &amp; Ekspor</span>
                                    <IconArrowRight size={13} />
                                </Link>
                            </div>
                        </div>

                        {/* 3D. Kesiapan Konten Website (Flex-1 agar rata bawah dengan Publikasi & Agenda) */}
                        <div className="flex-1 bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden flex flex-col">
                            <button
                                type="button"
                                onClick={() => setReadinessExpanded((prev) => !prev)}
                                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#fafcff] transition-colors cursor-pointer"
                            >
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-sm font-bold text-[#1f1f1f]">
                                            Kesiapan Konten Website
                                        </h2>
                                        <span
                                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                                allPillarsComplete
                                                    ? 'bg-[#edfded] text-[#288034] border border-[#bbf7d0]'
                                                    : 'bg-[#fff9eb] text-[#855f00] border border-[#fde68a]'
                                            }`}
                                        >
                                            {completedPillars}/{readinessPillars.length}
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#737373] mt-0.5">
                                        {allPillarsComplete
                                            ? 'Seluruh 6 pilar portal publik sudah aktif terisi'
                                            : 'Pantauan kelengkapan 6 pilar portal publik'}
                                    </p>
                                </div>
                                <span className="text-[#737373] shrink-0">
                                    {readinessExpanded ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                                </span>
                            </button>

                            {readinessExpanded && (
                                <div className="border-t border-[#e2e8f0] divide-y divide-[#f1f5f9] flex-1">
                                    {readinessPillars.map((pillar) => {
                                        const st = READINESS_STYLES[pillar.status] || READINESS_STYLES.empty;
                                        return (
                                            <Link
                                                key={pillar.key}
                                                href={pillar.href}
                                                className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#ecf3fe]/40 transition-colors group"
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <span className={`w-2 h-2 rounded-full shrink-0 ${st.dot}`} />
                                                    <div className="min-w-0">
                                                        <div className="text-xs font-semibold text-[#1f1f1f] group-hover:text-[#0968f6] truncate transition-colors">
                                                            {pillar.name}
                                                        </div>
                                                        <div className="text-[11px] text-[#737373] truncate mt-0.5">
                                                            {pillar.detail}
                                                        </div>
                                                    </div>
                                                </div>
                                                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${st.badge}`}>
                                                    {st.label}
                                                </span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 4. ANALITIK KUNJUNGAN WEBSITE PUBLIK (AKUMULASI KESELURUHAN — INTERNAL LARAVEL) */}
                <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                            <h2 className="text-sm font-bold text-[#1f1f1f]">
                                Statistik Kunjungan Website
                            </h2>
                            <p className="text-xs text-[#737373] mt-0.5">
                                Rekap keseluruhan kunjungan portal publik, perangkat pengunjung, halaman terpopuler, dan efektivitas formulir SPMB
                            </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#525252] self-start sm:self-auto shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0968f6]" />
                            <span>Hari ini: {tayanganHariIni.toLocaleString('id-ID')} tayangan</span>
                        </span>
                    </div>

                    {totalTayangan > 0 ? (
                        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Kolom Kiri (5 col): Ringkasan Angka, Proporsi Perangkat & Efektivitas SPMB */}
                            <div className="lg:col-span-5 space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5">
                                        <span className="text-[11px] font-medium text-[#737373]">Total Tayangan</span>
                                        <div className="text-2xl font-bold text-[#1f1f1f] mt-1 tracking-tight">
                                            {totalTayangan.toLocaleString('id-ID')}
                                        </div>
                                        <span className="text-[11px] text-[#525252]">halaman dibuka</span>
                                    </div>
                                    <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5">
                                        <span className="text-[11px] font-medium text-[#737373]">Pengunjung Unik</span>
                                        <div className="text-2xl font-bold text-[#1f1f1f] mt-1 tracking-tight">
                                            {pengunjungUnik.toLocaleString('id-ID')}
                                        </div>
                                        <span className="text-[11px] text-[#525252]">sejak portal aktif</span>
                                    </div>
                                </div>

                                {/* Proporsi Perangkat HP vs Desktop */}
                                <div className="rounded-xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5 space-y-2.5">
                                    <div className="flex items-center justify-between text-xs font-semibold text-[#1f1f1f]">
                                        <span>Proporsi Perangkat</span>
                                        <span className="text-[11px] font-medium text-[#737373]">HP vs Laptop</span>
                                    </div>
                                    <div className="h-2.5 rounded-full bg-[#e2e8f0] overflow-hidden flex">
                                        <div
                                            className="h-full bg-[#0968f6] transition-all duration-300"
                                            style={{ width: `${mobilePercent}%` }}
                                        />
                                        <div
                                            className="h-full bg-[#64748b] transition-all duration-300"
                                            style={{ width: `${desktopPercent}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-[#525252]">
                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                            <IconDeviceMobile size={14} className="text-[#0968f6]" />
                                            HP / Mobile: <strong className="text-[#1f1f1f]">{mobilePercent}%</strong>
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 font-medium">
                                            <IconDeviceDesktop size={14} className="text-[#64748b]" />
                                            Laptop / PC: <strong className="text-[#1f1f1f]">{desktopPercent}%</strong>
                                        </span>
                                    </div>
                                </div>

                                {/* Efektivitas Formulir SPMB */}
                                <div className="rounded-xl bg-[#ecf3fe]/60 border border-[#dceafe] p-3.5 flex items-center justify-between gap-3">
                                    <div>
                                        <div className="text-xs font-semibold text-[#0049b8]">
                                            Efektivitas Formulir SPMB
                                        </div>
                                        <p className="text-[11px] text-[#525252] mt-0.5">
                                            {spmbFormVisitors > 0
                                                ? `${spmbFormVisitors} pengunjung form → ${spmbSubmitted} pendaftar masuk`
                                                : `Belum ada kunjungan ke /spmb/daftar (${spmbSubmitted} pendaftar tersimpan)`}
                                        </p>
                                    </div>
                                    {spmbConversionPct !== null && (
                                        <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-[#dceafe] text-xs font-bold text-[#0049b8]">
                                            {spmbConversionPct}%
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Kolom Kanan (7 col): 5 Halaman Publik Terpopuler */}
                            <div className="lg:col-span-7 space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#525252]">
                                        Halaman Publik Terpopuler
                                    </h3>
                                    <span className="text-[11px] text-[#737373]">Tayangan &amp; pengunjung unik</span>
                                </div>

                                <div className="space-y-3">
                                    {topPages.map((page) => (
                                        <div key={page.path} className="space-y-1.5">
                                            <div className="flex items-center justify-between gap-3 text-xs">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="font-semibold text-[#1f1f1f] truncate">
                                                        {page.label}
                                                    </span>
                                                    <span className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-[#f1f5f9] text-[10.5px] font-mono text-[#64748b] truncate max-w-[180px]">
                                                        {page.path}
                                                    </span>
                                                </div>
                                                <span className="shrink-0 font-semibold text-[#1f1f1f] tabular-nums">
                                                    {page.hits.toLocaleString('id-ID')}{' '}
                                                    <span className="font-normal text-[#737373]">
                                                        ({page.unique_visitors} unik)
                                                    </span>
                                                </span>
                                            </div>
                                            <div className="h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-[#0968f6] transition-all duration-300"
                                                    style={{ width: `${page.percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="px-5 py-8 text-center">
                            <p className="text-sm font-semibold text-[#1f1f1f]">
                                Belum ada rekaman kunjungan portal publik
                            </p>
                            <p className="text-xs text-[#737373] mt-1 max-w-md mx-auto">
                                Pencatat kunjungan berjalan otomatis setiap kali masyarakat membuka halaman publik (Beranda, Jurusan, SPMB, TEFA, BKK). Kunjungan ke panel Admin CMS tidak ikut dihitung.
                            </p>
                            <div className="mt-4">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#ecf3fe] hover:bg-[#dceafe] text-[#0049b8] text-xs font-semibold transition-colors"
                                >
                                    <span>Buka Portal Publik</span>
                                    <IconExternalLink size={14} />
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
