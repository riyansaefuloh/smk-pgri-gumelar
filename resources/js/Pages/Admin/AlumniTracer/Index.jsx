import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconBrandWhatsapp,
    IconBriefcase,
    IconBuildingStore,
    IconEye,
    IconFileSpreadsheet,
    IconLayoutGrid,
    IconList,
    IconMail,
    IconQuote,
    IconRefresh,
    IconSchool,
    IconSearch,
    IconTrash,
    IconUserSearch,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import CmsSelect from '@/Components/Admin/CmsSelect';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import EmptyState from '@/Components/EmptyState';

const STATUS_BADGE_MAP = {
    Bekerja: 'border-blue-200 bg-blue-50 text-blue-700',
    Kuliah: 'border-indigo-200 bg-indigo-50 text-indigo-700',
    Wirausaha: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    'Mencari Kerja': 'border-amber-200 bg-amber-50 text-amber-800',
};

function formatDateIndo(dateValue) {
    if (!dateValue) return '-';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return String(dateValue);
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

function buildWhatsAppUrl(rawWa, alumniName) {
    const digits = String(rawWa || '').replace(/[^0-9]/g, '');
    if (!digits) return '';
    const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
    const msg = encodeURIComponent(
        `Halo ${alumniName || 'Alumni'}, kami dari Admin Tracer Study SMK PGRI Gumelar.`
    );
    return `https://wa.me/${normalized}?text=${msg}`;
}

function AlumniAvatar({ src, name, size = 'w-10 h-10 text-xs' }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const initial = String(name || 'A')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    if (src && !failed) {
        return (
            <img
                src={src}
                alt={name}
                onError={() => setFailed(true)}
                className={`${size} rounded-full object-cover border border-stroke-card bg-surface-secondary shrink-0`}
            />
        );
    }

    return (
        <div
            className={`${size} rounded-full bg-brand-50 border border-brand-200 text-brand-700 font-bold flex items-center justify-center shrink-0`}
        >
            {initial || 'A'}
        </div>
    );
}

export default function AlumniTracerIndex({
    title = 'Respon & Testimoni',
    tracers,
    stats,
    tahunOptions = [],
    header = null,
    testimoniHeader = null,
    filters = {},
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedTahun, setSelectedTahun] = useState(filters.tahun || '');
    const [selectedTestimoni, setSelectedTestimoni] = useState(filters.testimoni || '');
    const [perPage, setPerPage] = useState(Number(filters.per_page) || 10);
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
    const [tableLoading, setTableLoading] = useState(false);

    const [activeItem, setActiveItem] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [togglingId, setTogglingId] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const isFirstRender = useRef(true);

    const rows = Array.isArray(tracers?.data) ? tracers.data : [];
    const totalData = tracers?.total || 0;
    const currentPage = tracers?.current_page || 1;
    const lastPage = tracers?.last_page || 1;

    useEffect(() => {
        const hasOverlay = drawerOpen || deleteTarget !== null;
        document.body.style.overflow = hasOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [drawerOpen, deleteTarget]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') return;
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (drawerOpen) {
                setDrawerOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [drawerOpen, deleteTarget, deleting]);

    const applyFilters = (overrides = {}) => {
        const nextSearch = overrides.search !== undefined ? overrides.search : search;
        const nextStatus = overrides.status !== undefined ? overrides.status : selectedStatus;
        const nextTahun = overrides.tahun !== undefined ? overrides.tahun : selectedTahun;
        const nextTestimoni =
            overrides.testimoni !== undefined ? overrides.testimoni : selectedTestimoni;
        const nextPerPage = overrides.per_page !== undefined ? overrides.per_page : perPage;
        const nextPage = overrides.page !== undefined ? overrides.page : 1;

        const params = {
            search: nextSearch.trim() || undefined,
            status: nextStatus || undefined,
            tahun: nextTahun || undefined,
            testimoni: nextTestimoni || undefined,
            per_page: nextPerPage !== 10 ? nextPerPage : undefined,
            page: nextPage > 1 ? nextPage : undefined,
        };

        setTableLoading(true);
        router.get('/admin/alumni-tracer', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setTableLoading(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return undefined;
        }
        const timer = setTimeout(() => {
            applyFilters({ page: 1 });
        }, 350);
        return () => clearTimeout(timer);
    }, [search]);

    const handleResetAllFilters = () => {
        setSearch('');
        setSelectedStatus('');
        setSelectedTahun('');
        setSelectedTestimoni('');
        applyFilters({
            search: '',
            status: '',
            tahun: '',
            testimoni: '',
            page: 1,
        });
    };

    const handleToggleBeranda = (item) => {
        if (!item || togglingId === item.id) return;
        setTogglingId(item.id);
        router.patch(
            `/admin/alumni-tracer/${item.id}/toggle-beranda`,
            {},
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    const updatedList = page?.props?.tracers?.data;
                    if (activeItem?.id === item.id && Array.isArray(updatedList)) {
                        const fresh = updatedList.find((r) => r.id === item.id);
                        if (fresh) setActiveItem(fresh);
                    }
                },
                onFinish: () => setTogglingId(null),
            }
        );
    };

    const handleDelete = () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        router.delete(`/admin/alumni-tracer/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                if (activeItem?.id === deleteTarget.id) {
                    setDrawerOpen(false);
                    setActiveItem(null);
                }
                setDeleteTarget(null);
            },
        });
    };

    const exportUrl = useMemo(() => {
        const params = new URLSearchParams();
        if (search.trim()) params.append('search', search.trim());
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedTahun) params.append('tahun', selectedTahun);
        if (selectedTestimoni) params.append('testimoni', selectedTestimoni);
        const qs = params.toString();
        return `/admin/alumni-tracer/export${qs ? `?${qs}` : ''}`;
    }, [search, selectedStatus, selectedTahun, selectedTestimoni]);

    const hasActiveFilter = Boolean(
        search.trim() || selectedStatus || selectedTahun || selectedTestimoni
    );

    const summarizeCareer = (row) => {
        const parts = [];
        if (row.nama_tempat_kerja) {
            parts.push(
                row.posisi_pekerjaan
                    ? `${row.posisi_pekerjaan} · ${row.nama_tempat_kerja}`
                    : row.nama_tempat_kerja
            );
        }
        if (row.nama_kampus) {
            parts.push(
                row.program_studi
                    ? `${row.program_studi} · ${row.nama_kampus}`
                    : row.nama_kampus
            );
        }
        if (row.nama_usaha_bidang) {
            parts.push(row.nama_usaha_bidang);
        }
        return parts;
    };

    return (
        <AdminLayout
            title={title}
            subtitle="Kelola respon kuesioner Tracer Study alumni, moderasi testimoni beranda, dan ekspor data akreditasi."
        >
            <div className="space-y-6">
                {/* 1. PENGATURAN HEADER & DESKRIPSI HALAMAN PUBLIK (TRACER STUDY) */}
                <div className="space-y-4">
                    <HeaderSectionCard
                        theme="hifi"
                        title="Header & Deskripsi Utama (Tracer Study)"
                        description="Judul utama dan deskripsi pengantar yang tampil di bagian atas halaman Tracer Study website publik."
                        header={header}
                        submitUrl="/admin/alumni-tracer/header"
                        judulPlaceholder="Contoh: Mari Tetap Terhubung Melalui {Tracer Study}"
                    />

                    <HeaderSectionCard
                        theme="hifi"
                        title="Header & Deskripsi Seksi Testimoni Alumni"
                        description="Judul dan deskripsi pengantar di atas daftar kartu testimoni alumni pada halaman Tracer Study publik."
                        header={testimoniHeader}
                        submitUrl="/admin/alumni-tracer/testimoni-header"
                        judulPlaceholder="Contoh: {Pengalaman} Mereka, {Inspirasi} untuk Kita"
                    />
                </div>

                {/* 2. KATALOG RESPON TRACER STUDY (View Switcher + Toolbar + Tabel/Grid) */}
                <section className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden">
                    {/* Baris View Switcher */}
                    <div className="px-5 py-2.5 border-b border-stroke-card flex items-center justify-end">
                        <div className="inline-flex rounded-md border border-stroke-card p-0.5 bg-surface-secondary">
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                    viewMode === 'table'
                                        ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                        : 'text-content-secondary hover:text-content-primary font-medium'
                                }`}
                            >
                                <IconList size={14} className={viewMode === 'table' ? 'text-brand-500' : 'text-content-tertiary'} />
                                <span>Tabel</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                    viewMode === 'grid'
                                        ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                        : 'text-content-secondary hover:text-content-primary font-medium'
                                }`}
                            >
                                <IconLayoutGrid size={14} className={viewMode === 'grid' ? 'text-brand-500' : 'text-content-tertiary'} />
                                <span>Galeri Grid</span>
                            </button>
                        </div>
                    </div>

                    {/* Toolbar Pencarian, Filter & Export */}
                    <div className="px-5 py-3 bg-surface-primary border-b border-stroke-card flex flex-wrap items-center justify-between gap-2.5">
                        <div className="relative w-full sm:w-64">
                            <IconSearch
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama alumni, tahun lulus, tempat kerja..."
                                className="w-full h-10 pl-9 pr-9 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-content-tertiary hover:text-content-primary"
                                >
                                    <IconX size={16} />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <CmsSelect
                                value={selectedStatus}
                                onChange={(val) => {
                                    setSelectedStatus(val);
                                    applyFilters({ status: val, page: 1 });
                                }}
                                ariaLabel="Filter status alumni"
                                menuAlign="right"
                                className="w-full sm:w-44"
                                options={[
                                    { value: '', label: 'Semua Status' },
                                    { value: 'Bekerja', label: `Bekerja (${stats?.bekerja || 0})` },
                                    { value: 'Kuliah', label: `Kuliah (${stats?.kuliah || 0})` },
                                    { value: 'Wirausaha', label: `Wirausaha (${stats?.wirausaha || 0})` },
                                    {
                                        value: 'Mencari Kerja',
                                        label: `Mencari Kerja (${stats?.mencari_kerja || 0})`,
                                    },
                                ]}
                            />

                            <CmsSelect
                                value={selectedTahun ? String(selectedTahun) : ''}
                                onChange={(val) => {
                                    setSelectedTahun(val);
                                    applyFilters({ tahun: val, page: 1 });
                                }}
                                ariaLabel="Filter Tahun Kelulusan"
                                menuAlign="right"
                                className="w-full sm:w-40"
                                options={[
                                    { value: '', label: 'Semua Lulusan' },
                                    ...tahunOptions.map((tahun) => ({
                                        value: String(tahun),
                                        label: String(tahun),
                                    })),
                                ]}
                            />

                            <CmsSelect
                                value={selectedTestimoni}
                                onChange={(val) => {
                                    setSelectedTestimoni(val);
                                    applyFilters({ testimoni: val, page: 1 });
                                }}
                                ariaLabel="Filter Moderasi Testimoni"
                                menuAlign="right"
                                className="w-full sm:w-44"
                                options={[
                                    { value: '', label: 'Semua Testimoni' },
                                    { value: 'tampil', label: 'Tampil di Beranda' },
                                    { value: 'sembunyi', label: 'Disembunyikan / Arsip' },
                                ]}
                            />

                            {hasActiveFilter && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    tone="brand"
                                    size="md"
                                    prefixIcon={<IconRefresh size={15} />}
                                    onClick={handleResetAllFilters}
                                >
                                    Reset Filter
                                </CmsButton>
                            )}
                        </div>
                    </div>

                    {/* Baris Bawah Toolbar: Export Excel di Pojok Kanan */}
                    <div className="px-5 py-3 bg-surface-primary border-b border-stroke-card flex items-center justify-end">
                        <a
                            href={exportUrl}
                            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold shadow-xs transition shrink-0"
                            title="Ekspor Data Akreditasi Tracer Study ke Excel (.xlsx)"
                        >
                            <IconFileSpreadsheet size={17} className="text-white" />
                            <span>Export Excel</span>
                        </a>
                    </div>

                    {/* Tabel Respon & Moderasi Testimoni / Galeri Grid */}
                    <div className={`overflow-x-auto ${tableLoading ? 'opacity-60' : ''}`}>
                        {rows.length === 0 ? (
                            <EmptyState
                                compact
                                title={
                                    hasActiveFilter
                                        ? 'Data Respon Tidak Ditemukan'
                                        : 'Belum Ada Respon Tracer Study'
                                }
                                description={
                                    hasActiveFilter
                                        ? 'Tidak ada data alumni yang sesuai dengan pencarian atau filter yang dipilih.'
                                        : 'Belum ada alumni yang mengisi kuesioner Tracer Study. Bagikan kode validasi alumni agar alumni dapat mulai mengisi.'
                                }
                                actionText={hasActiveFilter ? 'Reset Filter' : null}
                                actionIcon={hasActiveFilter ? <IconRefresh size={15} /> : null}
                                actionVariant="outline"
                                onAction={hasActiveFilter ? handleResetAllFilters : undefined}
                                className="py-10 sm:py-12 px-4"
                            />
                        ) : viewMode === 'table' ? (
                            <table className="w-full min-w-[960px] table-fixed text-center border-collapse text-sm">
                                <thead>
                                    <tr className="border-b border-stroke-card bg-surface-secondary text-content-primary text-xs uppercase tracking-wider font-semibold">
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Alumni</th>
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Lulusan</th>
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Status</th>
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Karier / Pendidikan</th>
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Tampil Beranda</th>
                                        <th style={{ width: 'calc(100% / 6)' }} className="py-3 px-3 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card text-content-primary">
                                    {rows.map((row) => {
                                        const careerSummary = summarizeCareer(row);
                                        const hasTestimoni = Boolean(
                                            String(row.isi_testimoni_alumni || '').trim()
                                        );
                                        const isApproved = Boolean(row.status_tampil_beranda);
                                        const isToggling = togglingId === row.id;

                                        return (
                                            <tr
                                                key={row.id}
                                                className="hover:bg-surface-secondary/50 transition-colors"
                                            >
                                                {/* Alumni */}
                                                <td className="py-3.5 px-3 text-center">
                                                    <div className="inline-flex items-center justify-center gap-2.5 max-w-full text-left">
                                                        <AlumniAvatar
                                                            src={row.foto_profil_alumni}
                                                            name={row.nama_lengkap_alumni}
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="font-semibold text-content-primary truncate">
                                                                {row.nama_lengkap_alumni}
                                                            </div>
                                                            <div className="text-xs text-content-secondary truncate">
                                                                {row.nomor_whatsapp_alumni || '-'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Tahun Lulus */}
                                                <td className="py-3.5 px-3 text-center whitespace-nowrap">
                                                    <div className="text-sm font-semibold text-content-primary">
                                                        {row.tahun_kelulusan}
                                                    </div>
                                                    <div className="text-xs text-content-tertiary truncate">
                                                        {row.program_keahlian || 'TSM'}
                                                    </div>
                                                </td>

                                                {/* Status Multi-Label */}
                                                <td className="py-3.5 px-3 text-center">
                                                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                                                        {Array.isArray(row.status_alumni) &&
                                                        row.status_alumni.length > 0 ? (
                                                            row.status_alumni.map((st, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                                                        STATUS_BADGE_MAP[st] ||
                                                                        'border-stroke-card bg-surface-secondary text-content-secondary'
                                                                    }`}
                                                                >
                                                                    {st}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-content-tertiary">-</span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Rincian Karier / Studi */}
                                                <td className="py-3.5 px-3 text-center">
                                                    {careerSummary.length > 0 ? (
                                                        <div className="space-y-0.5 text-center">
                                                            {careerSummary.map((line, i) => (
                                                                <p
                                                                    key={i}
                                                                    className="text-xs text-content-secondary truncate"
                                                                    title={line}
                                                                >
                                                                    {line}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-content-tertiary">
                                                            Belum ada rincian
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Toggle Switch Moderasi Testimoni Beranda */}
                                                <td className="py-3.5 px-3 text-center whitespace-nowrap">
                                                    {hasTestimoni ? (
                                                        <div className="inline-flex items-center justify-center gap-2">
                                                            <button
                                                                type="button"
                                                                role="switch"
                                                                aria-checked={isApproved}
                                                                disabled={isToggling}
                                                                onClick={() => handleToggleBeranda(row)}
                                                                title={
                                                                    isApproved
                                                                        ? 'Sembunyikan testimoni dari Beranda'
                                                                        : 'Tampilkan testimoni di Beranda'
                                                                }
                                                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-50 ${
                                                                    isApproved
                                                                        ? 'bg-positive-500 border-positive-600'
                                                                        : 'bg-stroke-input border-stroke-input'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                                                        isApproved
                                                                            ? 'translate-x-4'
                                                                            : 'translate-x-0.5'
                                                                    }`}
                                                                />
                                                            </button>
                                                            <span
                                                                className={`text-xs font-medium ${
                                                                    isApproved
                                                                        ? 'text-content-positive'
                                                                        : 'text-content-tertiary'
                                                                }`}
                                                            >
                                                                {isApproved ? 'Tampil' : 'Arsip'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-content-disabled italic">
                                                            Tanpa testimoni
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Aksi */}
                                                <td className="py-3.5 px-3 text-center whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-center gap-1">
                                                        <CmsButton
                                                            type="button"
                                                            hierarchy="tertiary"
                                                            tone="brand"
                                                            size="icon-sm"
                                                            title="Lihat rincian respon & testimoni"
                                                            onClick={() => {
                                                                setActiveItem(row);
                                                                setDrawerOpen(true);
                                                            }}
                                                        >
                                                            <IconEye size={16} />
                                                        </CmsButton>

                                                        {row.nomor_whatsapp_alumni && (
                                                            <a
                                                                href={buildWhatsAppUrl(
                                                                    row.nomor_whatsapp_alumni,
                                                                    row.nama_lengkap_alumni
                                                                )}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                title="Hubungi via WhatsApp"
                                                                className="w-8 h-8 rounded-md inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-500/10 transition select-none"
                                                            >
                                                                <IconBrandWhatsapp size={16} />
                                                            </a>
                                                        )}

                                                        <CmsButton
                                                            type="button"
                                                            hierarchy="tertiary"
                                                            tone="danger"
                                                            size="icon-sm"
                                                            title="Hapus respon alumni"
                                                            onClick={() => setDeleteTarget(row)}
                                                        >
                                                            <IconTrash size={16} />
                                                        </CmsButton>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            /* Mode Galeri Grid */
                            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {rows.map((row) => {
                                    const careerSummary = summarizeCareer(row);
                                    const hasTestimoni = Boolean(
                                        String(row.isi_testimoni_alumni || '').trim()
                                    );
                                    const isApproved = Boolean(row.status_tampil_beranda);
                                    const isToggling = togglingId === row.id;

                                    return (
                                        <div
                                            key={row.id}
                                            className="rounded-xl border border-stroke-card bg-surface-primary p-4 flex flex-col justify-between gap-4 shadow-xs hover:border-brand-300 transition-colors"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <AlumniAvatar
                                                        src={row.foto_profil_alumni}
                                                        name={row.nama_lengkap_alumni}
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setActiveItem(row);
                                                                setDrawerOpen(true);
                                                            }}
                                                            className="text-left focus:outline-none group w-full"
                                                        >
                                                            <h3 className="text-sm font-bold text-content-primary truncate group-hover:text-brand-600 group-hover:underline">
                                                                {row.nama_lengkap_alumni}
                                                            </h3>
                                                        </button>
                                                        <p className="text-xs text-content-tertiary truncate">
                                                            Lulusan {row.tahun_kelulusan} &bull; {row.program_keahlian || 'TSM'}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-1.5">
                                                    {Array.isArray(row.status_alumni) &&
                                                    row.status_alumni.length > 0 ? (
                                                        row.status_alumni.map((st, idx) => (
                                                            <span
                                                                key={idx}
                                                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                                                    STATUS_BADGE_MAP[st] ||
                                                                    'border-stroke-card bg-surface-secondary text-content-secondary'
                                                                }`}
                                                            >
                                                                {st}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-content-tertiary">-</span>
                                                    )}
                                                </div>

                                                <div className="space-y-0.5">
                                                    {careerSummary.length > 0 ? (
                                                        careerSummary.map((line, i) => (
                                                            <p
                                                                key={i}
                                                                className="text-xs text-content-secondary truncate"
                                                                title={line}
                                                            >
                                                                {line}
                                                            </p>
                                                        ))
                                                    ) : (
                                                        <p className="text-xs text-content-tertiary">
                                                            Belum ada rincian
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="pt-3 border-t border-stroke-card flex items-center justify-between gap-2">
                                                {hasTestimoni ? (
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            role="switch"
                                                            aria-checked={isApproved}
                                                            disabled={isToggling}
                                                            onClick={() => handleToggleBeranda(row)}
                                                            title={
                                                                isApproved
                                                                    ? 'Sembunyikan testimoni dari Beranda'
                                                                    : 'Tampilkan testimoni di Beranda'
                                                            }
                                                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-50 ${
                                                                isApproved
                                                                    ? 'bg-positive-500 border-positive-600'
                                                                    : 'bg-stroke-input border-stroke-input'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                                                    isApproved ? 'translate-x-4' : 'translate-x-0.5'
                                                                }`}
                                                            />
                                                        </button>
                                                        <span
                                                            className={`text-xs font-medium ${
                                                                isApproved
                                                                    ? 'text-content-positive'
                                                                    : 'text-content-tertiary'
                                                            }`}
                                                        >
                                                            {isApproved ? 'Tampil' : 'Arsip'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-content-disabled italic">
                                                        Tanpa testimoni
                                                    </span>
                                                )}

                                                <div className="inline-flex items-center gap-1">
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="brand"
                                                        size="icon-sm"
                                                        title="Lihat rincian respon & testimoni"
                                                        onClick={() => {
                                                            setActiveItem(row);
                                                            setDrawerOpen(true);
                                                        }}
                                                    >
                                                        <IconEye size={16} />
                                                    </CmsButton>

                                                    {row.nomor_whatsapp_alumni && (
                                                        <a
                                                            href={buildWhatsAppUrl(
                                                                row.nomor_whatsapp_alumni,
                                                                row.nama_lengkap_alumni
                                                            )}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            title="Hubungi via WhatsApp"
                                                            className="w-8 h-8 rounded-md inline-flex items-center justify-center text-emerald-600 hover:bg-emerald-500/10 transition select-none"
                                                        >
                                                            <IconBrandWhatsapp size={16} />
                                                        </a>
                                                    )}

                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        title="Hapus respon alumni"
                                                        onClick={() => setDeleteTarget(row)}
                                                    >
                                                        <IconTrash size={16} />
                                                    </CmsButton>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer Pagination */}
                    {totalData > 0 && (
                        <div className="p-4 border-t border-stroke-card bg-surface-primary">
                            <TailwindPagination
                                currentPage={currentPage}
                                totalPages={lastPage}
                                pageSize={perPage}
                                pageSizeOptions={[10, 20, 50, 100]}
                                onPageChange={(page) => applyFilters({ page })}
                                onPageSizeChange={(newSize) => {
                                    setPerPage(newSize);
                                    applyFilters({ per_page: newSize, page: 1 });
                                }}
                                disabled={tableLoading}
                            />
                        </div>
                    )}
                </section>
            </div>

            {/* Slide-Over Drawer: Detail Respon & Moderasi Testimoni */}
            {drawerOpen &&
                activeItem &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px] transition-opacity"
                            onClick={() => setDrawerOpen(false)}
                        />
                        <div className="relative z-[70] w-full max-w-xl bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col overflow-hidden">
                            {/* Header Drawer */}
                            <div className="px-6 py-4 border-b border-stroke-card bg-surface-primary flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-content-primary">
                                        Detail Respon Alumni
                                    </h2>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Diisi pada {formatDateIndo(activeItem.created_at)}
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={() => setDrawerOpen(false)}
                                    aria-label="Tutup panel"
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            {/* Body Drawer */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {/* Kartu Identitas Alumni */}
                                <div className="p-4 rounded-xl bg-surface-secondary/70 border border-stroke-card flex items-start gap-4">
                                    <AlumniAvatar
                                        src={activeItem.foto_profil_alumni}
                                        name={activeItem.nama_lengkap_alumni}
                                        size="w-14 h-14 text-base"
                                    />
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <h3 className="text-base font-bold text-content-primary">
                                            {activeItem.nama_lengkap_alumni}
                                        </h3>
                                        <p className="text-xs text-content-secondary">
                                            Angkatan Lulus{' '}
                                            <span className="font-semibold text-content-primary">
                                                {activeItem.tahun_kelulusan}
                                            </span>{' '}
                                            &bull; {activeItem.program_keahlian || 'Teknik Sepeda Motor (TSM)'}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-content-secondary">
                                            {activeItem.nomor_whatsapp_alumni && (
                                                <a
                                                    href={buildWhatsAppUrl(
                                                        activeItem.nomor_whatsapp_alumni,
                                                        activeItem.nama_lengkap_alumni
                                                    )}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                                                >
                                                    <IconBrandWhatsapp size={14} />
                                                    <span>{activeItem.nomor_whatsapp_alumni}</span>
                                                </a>
                                            )}
                                            {activeItem.email_alumni && (
                                                <span className="inline-flex items-center gap-1">
                                                    <IconMail size={14} className="text-content-tertiary" />
                                                    <span>{activeItem.email_alumni}</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Status Saat Ini */}
                                <div className="space-y-2.5">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-content-tertiary">
                                        Status Aktivitas Setelah Lulus
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {Array.isArray(activeItem.status_alumni) &&
                                        activeItem.status_alumni.length > 0 ? (
                                            activeItem.status_alumni.map((st, i) => (
                                                <span
                                                    key={i}
                                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                                                        STATUS_BADGE_MAP[st] ||
                                                        'border-stroke-card bg-surface-secondary text-content-primary'
                                                    }`}
                                                >
                                                    {st}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-content-tertiary">-</span>
                                        )}
                                    </div>
                                </div>

                                {/* Rincian Bekerja / Kuliah / Wirausaha */}
                                <div className="space-y-3">
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-content-tertiary">
                                        Rincian Karier &amp; Pendidikan
                                    </h4>
                                    <div className="divide-y divide-stroke-card rounded-xl border border-stroke-card bg-surface-primary overflow-hidden">
                                        {(activeItem.nama_tempat_kerja || activeItem.posisi_pekerjaan) && (
                                            <div className="p-3.5 flex items-start gap-3">
                                                <IconBriefcase size={18} className="text-blue-600 shrink-0 mt-0.5" />
                                                <div className="text-xs space-y-0.5">
                                                    <div className="font-semibold text-content-primary">
                                                        {activeItem.nama_tempat_kerja || '-'}
                                                    </div>
                                                    <div className="text-content-secondary">
                                                        Posisi: {activeItem.posisi_pekerjaan || '-'}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {(activeItem.nama_kampus || activeItem.program_studi) && (
                                            <div className="p-3.5 flex items-start gap-3">
                                                <IconSchool size={18} className="text-indigo-600 shrink-0 mt-0.5" />
                                                <div className="text-xs space-y-0.5">
                                                    <div className="font-semibold text-content-primary">
                                                        {activeItem.nama_kampus || '-'}
                                                    </div>
                                                    <div className="text-content-secondary">
                                                        Program Studi: {activeItem.program_studi || '-'}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {activeItem.nama_usaha_bidang && (
                                            <div className="p-3.5 flex items-start gap-3">
                                                <IconBuildingStore
                                                    size={18}
                                                    className="text-emerald-600 shrink-0 mt-0.5"
                                                />
                                                <div className="text-xs space-y-0.5">
                                                    <div className="font-semibold text-content-primary">
                                                        Wirausaha
                                                    </div>
                                                    <div className="text-content-secondary">
                                                        {activeItem.nama_usaha_bidang}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {!activeItem.nama_tempat_kerja &&
                                            !activeItem.posisi_pekerjaan &&
                                            !activeItem.nama_kampus &&
                                            !activeItem.program_studi &&
                                            !activeItem.nama_usaha_bidang && (
                                                <div className="p-4 text-xs text-content-tertiary flex items-center gap-2">
                                                    <IconUserSearch size={16} />
                                                    <span>Tidak ada rincian tempat kerja, kampus, atau usaha.</span>
                                                </div>
                                            )}
                                    </div>
                                </div>

                                {/* Testimoni & Moderasi Beranda */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <h4 className="text-xs font-semibold uppercase tracking-wider text-content-tertiary">
                                            Testimoni Alumni
                                        </h4>
                                        {String(activeItem.isi_testimoni_alumni || '').trim() && (
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                    activeItem.status_tampil_beranda
                                                        ? 'bg-positive-100 border-positive-500/30 text-content-positive'
                                                        : 'bg-surface-secondary border-stroke-card text-content-secondary'
                                                }`}
                                            >
                                                {activeItem.status_tampil_beranda
                                                    ? 'Disetujui (Tampil di Beranda)'
                                                    : 'Disembunyikan (Arsip)'}
                                            </span>
                                        )}
                                    </div>

                                    {String(activeItem.isi_testimoni_alumni || '').trim() ? (
                                        <div className="p-4 rounded-xl bg-brand-50/50 border border-brand-200/70 space-y-3">
                                            <div className="flex items-start gap-2.5">
                                                <IconQuote size={18} className="text-brand-500 shrink-0 mt-0.5" />
                                                <p className="text-xs sm:text-sm text-content-primary leading-relaxed italic whitespace-pre-line">
                                                    <span className="font-number not-italic">&ldquo;</span>
                                                    {activeItem.isi_testimoni_alumni}
                                                    <span className="font-number not-italic">&rdquo;</span>
                                                </p>
                                            </div>
                                            <div className="pt-2 border-t border-brand-200/60 flex justify-end">
                                                <CmsButton
                                                    type="button"
                                                    hierarchy={
                                                        activeItem.status_tampil_beranda
                                                            ? 'secondary'
                                                            : 'primary'
                                                    }
                                                    size="sm"
                                                    loading={togglingId === activeItem.id}
                                                    onClick={() => handleToggleBeranda(activeItem)}
                                                >
                                                    {activeItem.status_tampil_beranda
                                                        ? 'Sembunyikan dari Beranda'
                                                        : 'Setujui Tampil di Beranda'}
                                                </CmsButton>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 rounded-xl border border-dashed border-stroke-input text-xs text-content-tertiary">
                                            Responden ini tidak menyertakan pesan testimoni.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Footer Drawer */}
                            <div className="px-6 py-4 border-t border-stroke-card bg-surface-primary flex items-center justify-between gap-2">
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    tone="danger"
                                    size="sm"
                                    prefixIcon={<IconTrash size={15} />}
                                    onClick={() => setDeleteTarget(activeItem)}
                                >
                                    Hapus Data
                                </CmsButton>
                                <CmsButton
                                    type="button"
                                    hierarchy="secondary"
                                    size="sm"
                                    onClick={() => setDrawerOpen(false)}
                                >
                                    Tutup
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Modal Konfirmasi Hapus */}
            {deleteTarget &&
                createPortal(
                    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
                        <div
                            className="fixed inset-0 bg-brand-900/40 backdrop-blur-[1px]"
                            onClick={() => !deleting && setDeleteTarget(null)}
                        />
                        <div className="relative z-10 w-full max-w-md bg-surface-primary rounded-2xl border border-stroke-card shadow-2xl p-6 space-y-4">
                            <div className="flex items-start gap-3.5">
                                <div className="w-10 h-10 rounded-full bg-negative-100 text-content-negative flex items-center justify-center shrink-0">
                                    <IconAlertCircle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-content-primary">
                                        Hapus Data Respon Alumni?
                                    </h3>
                                    <p className="text-xs sm:text-sm text-content-secondary mt-1 leading-relaxed">
                                        Data Tracer Study milik{' '}
                                        <span className="font-bold text-content-primary">
                                            {deleteTarget.nama_lengkap_alumni}
                                        </span>{' '}
                                        akan dihapus permanen dari sistem.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={() => setDeleteTarget(null)}
                                    disabled={deleting}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    hierarchy="primary"
                                    tone="danger"
                                    size="sm"
                                    loading={deleting}
                                    onClick={handleDelete}
                                >
                                    {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
