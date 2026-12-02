import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconBriefcase,
    IconBuilding,
    IconCalendar,
    IconEdit,
    IconExternalLink,
    IconEye,
    IconFilter,
    IconLayoutGrid,
    IconList,
    IconMapPin,
    IconPlus,
    IconRefresh,
    IconSchool,
    IconSearch,
    IconTrash,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import CmsDatePicker from '@/Components/Admin/CmsDatePicker';
import CmsSelect from '@/Components/Admin/CmsSelect';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import EmptyState from '@/Components/EmptyState';

const TIPE_PEKERJAAN_OPTIONS = [
    'Full-Time',
    'Part-Time',
    'Kontrak',
    'Magang / PKL',
    'Freelance',
];

const PENDIDIKAN_MINIMAL_OPTIONS = [
    'SMK / SMA Sederajat',
    'D3',
    'S1',
    'Semua Jenjang',
];

function inputClass(hasError) {
    return `w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;
}

function textareaClass(hasError) {
    return `w-full p-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;
}

function formatDateId(dateValue) {
    if (!dateValue) return '-';
    const raw = String(dateValue).slice(0, 10);
    const parsed = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return raw;
    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function toInputDate(dateValue) {
    if (!dateValue) return '';
    return String(dateValue).slice(0, 10);
}

function isPastDeadline(dateValue) {
    if (!dateValue) return false;
    const raw = String(dateValue).slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    return raw < today;
}

/**
 * Halaman Pengelolaan Papan Lowongan Kerja (BKK) - Job Center & BKK
 * - Header Halaman Publik (collapsible & simpan mandiri)
 * - Tab Status (Semua / Aktif / Nonaktif), Filter Tipe Pekerjaan, Pencarian, Tabel / Galeri Grid, Pagination
 * - Slide-Over Drawer Tambah / Edit, Modal Pratinjau, Modal Konfirmasi Hapus
 */
export default function LowonganKerjaIndex({
    title,
    lowongans,
    header,
    statusCounts = { semua: 0, aktif: 0, nonaktif: 0 },
    filters,
}) {
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
    const [tableLoading, setTableLoading] = useState(false);

    // Filter & Search
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || 'semua');
    const [tipeFilter, setTipeFilter] = useState(filters?.tipe || '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);

    const statusRef = useRef(statusFilter);
    const tipeRef = useRef(tipeFilter);
    const perPageRef = useRef(perPage);
    const isFirstRender = useRef(true);

    // Overlay States
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingLowongan, setEditingLowongan] = useState(null);
    const [previewLowongan, setPreviewLowongan] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    // Form Tambah / Edit Lowongan Kerja
    const lowonganForm = useForm({
        _method: 'post',
        posisi_pekerjaan: '',
        nama_perusahaan_mitra: '',
        lokasi_penempatan: '',
        tipe_pekerjaan: 'Full-Time',
        pendidikan_minimal: 'SMK / SMA Sederajat',
        batas_akhir_lamaran: '',
        deskripsi_pekerjaan: '',
        link_pendaftaran: '',
        status_aktif: true,
    });

    // Lock body scroll & Escape handler
    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(previewLowongan) || Boolean(deleteTarget);
        document.body.style.overflow = hasOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [drawerOpen, previewLowongan, deleteTarget]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (previewLowongan) {
                setPreviewLowongan(null);
                return;
            }
            if (drawerOpen && !lowonganForm.processing) {
                closeDrawer();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [drawerOpen, previewLowongan, deleteTarget, deleting, lowonganForm.processing]);

    const navigateList = (overrides = {}, { replace = false } = {}) => {
        const params = {
            search: overrides.search !== undefined ? overrides.search : search.trim(),
            status: overrides.status !== undefined ? overrides.status : statusRef.current,
            tipe: overrides.tipe !== undefined ? overrides.tipe : tipeRef.current,
            per_page: overrides.per_page !== undefined ? overrides.per_page : perPageRef.current,
            page: overrides.page !== undefined ? overrides.page : 1,
        };
        if (!params.search) delete params.search;
        if (!params.status || params.status === 'semua') delete params.status;
        if (!params.tipe) delete params.tipe;

        router.get('/admin/lowongan-kerja', params, {
            preserveState: true,
            preserveScroll: true,
            replace,
            onStart: () => setTableLoading(true),
            onFinish: () => setTableLoading(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return undefined;
        }
        const timer = setTimeout(() => {
            navigateList({}, { replace: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleStatusChange = (nextStatus) => {
        statusRef.current = nextStatus;
        setStatusFilter(nextStatus);
        navigateList({ status: nextStatus, page: 1 }, { replace: true });
    };

    const handleTipeChange = (nextTipe) => {
        tipeRef.current = nextTipe;
        setTipeFilter(nextTipe);
        navigateList({ tipe: nextTipe, page: 1 }, { replace: true });
    };

    const handleResetFilters = () => {
        statusRef.current = 'semua';
        tipeRef.current = '';
        setStatusFilter('semua');
        setTipeFilter('');
        setSearch('');
        if (!search.trim()) {
            navigateList({ search: '', status: 'semua', tipe: '', page: 1 }, { replace: true });
        }
    };

    const openCreateDrawer = () => {
        setEditingLowongan(null);
        lowonganForm.clearErrors();
        lowonganForm.setData({
            _method: 'post',
            posisi_pekerjaan: '',
            nama_perusahaan_mitra: '',
            lokasi_penempatan: '',
            tipe_pekerjaan: 'Full-Time',
            pendidikan_minimal: 'SMK / SMA Sederajat',
            batas_akhir_lamaran: '',
            deskripsi_pekerjaan: '',
            link_pendaftaran: '',
            status_aktif: true,
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingLowongan(item);
        lowonganForm.clearErrors();
        lowonganForm.setData({
            _method: 'put',
            posisi_pekerjaan: item.posisi_pekerjaan || '',
            nama_perusahaan_mitra: item.nama_perusahaan_mitra || '',
            lokasi_penempatan: item.lokasi_penempatan || '',
            tipe_pekerjaan: item.tipe_pekerjaan || 'Full-Time',
            pendidikan_minimal: item.pendidikan_minimal || 'SMK / SMA Sederajat',
            batas_akhir_lamaran: toInputDate(item.batas_akhir_lamaran),
            deskripsi_pekerjaan: item.deskripsi_pekerjaan || '',
            link_pendaftaran: item.link_pendaftaran || '',
            status_aktif: Boolean(item.status_aktif),
        });
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setEditingLowongan(null);
        lowonganForm.reset();
        lowonganForm.clearErrors();
    };

    const handleSubmitDrawer = (e) => {
        e.preventDefault();
        const url = editingLowongan
            ? `/admin/lowongan-kerja/${editingLowongan.id}`
            : '/admin/lowongan-kerja';

        lowonganForm.post(url, {
            preserveScroll: true,
            onSuccess: () => closeDrawer(),
        });
    };

    const handleToggleStatus = (item) => {
        if (togglingId) return;
        setTogglingId(item.id);
        router.patch(`/admin/lowongan-kerja/${item.id}/toggle`, {}, {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => setTogglingId(null),
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/lowongan-kerja/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = lowongans?.data || [];
    const currentPage = lowongans?.current_page || 1;
    const totalPages = lowongans?.last_page || 1;

    const statusTabs = [
        { key: 'semua', label: 'Semua', count: statusCounts.semua ?? 0 },
        { key: 'aktif', label: 'Aktif', count: statusCounts.aktif ?? 0 },
        { key: 'nonaktif', label: 'Nonaktif', count: statusCounts.nonaktif ?? 0 },
    ];

    const hasActiveFilters = Boolean(search.trim() || statusFilter !== 'semua' || tipeFilter);

    return (
        <AdminLayout
            title={title || 'Papan Lowongan Kerja'}
            subtitle="Kelola informasi lowongan kerja BKK terverifikasi untuk siswa tingkat akhir dan alumni."
            headerActions={
                <CmsButton
                    hierarchy="primary"
                    size="md"
                    prefixIcon={<IconPlus size={16} />}
                    onClick={openCreateDrawer}
                >
                    Tambah Lowongan
                </CmsButton>
            }
        >
            <div className="space-y-5 text-content-primary">
                {/* CARD 1: Header Halaman Publik (Word-Chip Highlight & Mandiri) */}
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Papan Lowongan Kerja / BKK)"
                    description="Judul utama dan teks pengantar di atas halaman publik Bursa Kerja Khusus (BKK)."
                    header={header}
                    submitUrl="/admin/lowongan-kerja/header"
                    judulPlaceholder="Contoh: Temukan Peluang Kariermu di Sini..."
                    subjudulPlaceholder="Masukkan deskripsi pengantar halaman lowongan kerja..."
                    showSubjudulInPreview={false}
                    fullWidthFooter
                />

                {/* CARD 2: Katalog Papan Lowongan Kerja */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    <div className="px-5 pt-2.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 overflow-x-auto">
                            {statusTabs.map((tab) => {
                                const active = statusFilter === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => handleStatusChange(tab.key)}
                                        className={`px-3 py-2 text-sm border-b-2 whitespace-nowrap transition ${
                                            active
                                                ? 'border-brand-500 font-bold text-brand-600'
                                                : 'border-transparent font-medium text-content-secondary hover:text-content-primary'
                                        }`}
                                    >
                                        {tab.label} ({tab.count})
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pb-2 flex items-center gap-2">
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
                    </div>

                    {/* Toolbar Pencarian & Filter */}
                    <div className="px-5 py-3 bg-surface-primary border-b border-stroke-card flex flex-row items-center justify-between gap-2.5">
                        <div className="relative flex-1 min-w-0 max-w-xs">
                            <IconSearch
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari posisi, perusahaan, atau lokasi..."
                                aria-label="Cari posisi, perusahaan, atau lokasi"
                                className="w-full h-10 pl-9 pr-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                            {hasActiveFilters && (
                                <CmsButton
                                    hierarchy="tertiary"
                                    tone="brand"
                                    size="md"
                                    prefixIcon={<IconRefresh size={16} />}
                                    onClick={handleResetFilters}
                                >
                                    Reset
                                </CmsButton>
                            )}

                            <CmsSelect
                                value={tipeFilter}
                                onChange={handleTipeChange}
                                ariaLabel="Filter tipe pekerjaan"
                                prefixIcon={<IconFilter size={15} />}
                                menuAlign="right"
                                className="w-52"
                                options={[
                                    { value: '', label: 'Semua Tipe Pekerjaan' },
                                    ...TIPE_PEKERJAAN_OPTIONS.map((opt) => ({
                                        value: opt,
                                        label: opt,
                                    })),
                                ]}
                            />
                        </div>
                    </div>

                    <div className="relative">
                        {tableLoading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-primary/75 backdrop-blur-[1px]">
                                <span className="text-xs font-medium text-brand-600">
                                    Memuat data...
                                </span>
                            </div>
                        )}

                        {items.length === 0 ? (
                            <EmptyState
                                compact
                                title={hasActiveFilters ? 'Lowongan Tidak Ditemukan' : 'Belum Ada Lowongan Kerja'}
                                description={
                                    hasActiveFilters
                                        ? 'Tidak ada lowongan kerja yang sesuai dengan pencarian, tab status, atau tipe pekerjaan yang dipilih.'
                                        : 'Tambahkan informasi lowongan kerja dari mitra industri untuk siswa tingkat akhir dan alumni.'
                                }
                                actionText={hasActiveFilters ? 'Reset Filter' : 'Tambah Lowongan Pertama'}
                                actionIcon={hasActiveFilters ? <IconRefresh size={15} /> : <IconPlus size={15} />}
                                actionVariant="outline"
                                onAction={hasActiveFilters ? handleResetFilters : openCreateDrawer}
                            />
                        ) : viewMode === 'table' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-surface-secondary text-content-primary font-semibold uppercase tracking-wider border-b border-stroke-card">
                                        <tr>
                                            <th className="px-4 py-3">Posisi &amp; Perusahaan</th>
                                            <th className="px-4 py-3 w-48">Lokasi &amp; Tipe</th>
                                            <th className="px-4 py-3 w-44">Pendidikan &amp; Batas</th>
                                            <th className="px-4 py-3 w-28 text-center">Status</th>
                                            <th className="px-4 py-3 w-40 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stroke-card">
                                        {items.map((item) => {
                                            const expired = isPastDeadline(item.batas_akhir_lamaran);
                                            return (
                                                <tr key={item.id} className="hover:bg-brand-50/60 transition-colors">
                                                    <td className="px-4 py-3 align-middle">
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewLowongan(item)}
                                                            className="text-left group focus:outline-none max-w-md"
                                                        >
                                                            <div className="text-sm font-semibold text-content-primary group-hover:text-brand-600 group-hover:underline line-clamp-1">
                                                                {item.posisi_pekerjaan}
                                                            </div>
                                                            <div className="text-xs text-content-secondary mt-0.5 flex items-center gap-1.5">
                                                                <IconBuilding size={13} className="text-content-tertiary shrink-0" />
                                                                <span className="truncate">{item.nama_perusahaan_mitra}</span>
                                                            </div>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3 align-middle">
                                                        <div className="space-y-1">
                                                            <div className="text-xs text-content-primary flex items-center gap-1">
                                                                <IconMapPin size={13} className="text-content-tertiary shrink-0" />
                                                                <span className="truncate max-w-[160px]">{item.lokasi_penempatan}</span>
                                                            </div>
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] border border-brand-500/20 bg-brand-500/10 text-brand-600 font-medium">
                                                                {item.tipe_pekerjaan}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 align-middle">
                                                        <div className="space-y-1">
                                                            <div className="text-xs font-medium text-content-primary">
                                                                {item.pendidikan_minimal}
                                                            </div>
                                                            <div className={`text-[11px] flex items-center gap-1 ${expired ? 'text-content-negative font-medium' : 'text-content-secondary'}`}>
                                                                <IconCalendar size={12} className="shrink-0" />
                                                                <span>
                                                                    {formatDateId(item.batas_akhir_lamaran)}
                                                                    {expired ? ' (Berakhir)' : ''}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 align-middle text-center">
                                                        <button
                                                            type="button"
                                                            disabled={togglingId === item.id}
                                                            onClick={() => handleToggleStatus(item)}
                                                            title="Klik untuk mengubah status lowongan"
                                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                                                item.status_aktif
                                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                                                    : 'bg-surface-secondary text-content-secondary border-stroke-card hover:bg-slate-200/70'
                                                            }`}
                                                        >
                                                            <span className={`w-1.5 h-1.5 rounded-full ${item.status_aktif ? 'bg-emerald-500' : 'bg-content-disabled'}`} />
                                                            <span>{item.status_aktif ? 'Aktif' : 'Nonaktif'}</span>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3 align-middle text-right">
                                                        <div className="inline-flex items-center gap-1">
                                                            <CmsButton
                                                                hierarchy="tertiary"
                                                                tone="brand"
                                                                size="icon-sm"
                                                                title="Pratinjau"
                                                                aria-label={`Pratinjau ${item.posisi_pekerjaan}`}
                                                                onClick={() => setPreviewLowongan(item)}
                                                                prefixIcon={<IconEye size={15} />}
                                                            />
                                                            {item.link_pendaftaran && (
                                                                <a
                                                                    href={item.link_pendaftaran}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Buka link pendaftaran"
                                                                    aria-label={`Buka link pendaftaran ${item.posisi_pekerjaan}`}
                                                                    className="inline-flex items-center justify-center w-8 h-8 rounded-md text-content-secondary hover:text-brand-600 hover:bg-brand-50 transition"
                                                                >
                                                                    <IconExternalLink size={15} />
                                                                </a>
                                                            )}
                                                            <CmsButton
                                                                hierarchy="tertiary"
                                                                tone="warning"
                                                                size="icon-sm"
                                                                title="Edit"
                                                                aria-label={`Edit ${item.posisi_pekerjaan}`}
                                                                onClick={() => openEditDrawer(item)}
                                                                prefixIcon={<IconEdit size={15} />}
                                                            />
                                                            <CmsButton
                                                                hierarchy="tertiary"
                                                                tone="danger"
                                                                size="icon-sm"
                                                                title="Hapus"
                                                                aria-label={`Hapus ${item.posisi_pekerjaan}`}
                                                                onClick={() => setDeleteTarget(item)}
                                                                prefixIcon={<IconTrash size={15} />}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            /* MODE GALERI GRID */
                            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {items.map((item) => {
                                    const expired = isPastDeadline(item.batas_akhir_lamaran);
                                    return (
                                        <div
                                            key={item.id}
                                            className="rounded-xl border border-stroke-card bg-surface-primary p-4 flex flex-col justify-between gap-4 shadow-xs hover:border-brand-300 transition-colors"
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-medium">
                                                        {item.tipe_pekerjaan}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === item.id}
                                                        onClick={() => handleToggleStatus(item)}
                                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                                                            item.status_aktif
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                : 'bg-surface-secondary text-content-secondary border-stroke-card'
                                                        }`}
                                                    >
                                                        <span className={`w-1.5 h-1.5 rounded-full ${item.status_aktif ? 'bg-emerald-500' : 'bg-content-disabled'}`} />
                                                        <span>{item.status_aktif ? 'Aktif' : 'Nonaktif'}</span>
                                                    </button>
                                                </div>

                                                <div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewLowongan(item)}
                                                        className="text-left focus:outline-none group"
                                                    >
                                                        <h3 className="text-base font-bold text-content-primary line-clamp-2 group-hover:text-brand-600 group-hover:underline">
                                                            {item.posisi_pekerjaan}
                                                        </h3>
                                                    </button>
                                                    <p className="text-xs font-medium text-content-secondary mt-1 flex items-center gap-1.5">
                                                        <IconBuilding size={13} className="text-content-tertiary shrink-0" />
                                                        <span className="truncate">{item.nama_perusahaan_mitra}</span>
                                                    </p>
                                                </div>

                                                <div className="space-y-1 text-xs text-content-secondary pt-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <IconMapPin size={13} className="text-content-tertiary shrink-0" />
                                                        <span className="truncate">{item.lokasi_penempatan}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <IconSchool size={13} className="text-content-tertiary shrink-0" />
                                                        <span>Min. {item.pendidikan_minimal}</span>
                                                    </div>
                                                    <div className={`flex items-center gap-1.5 ${expired ? 'text-content-negative font-medium' : ''}`}>
                                                        <IconCalendar size={13} className="shrink-0" />
                                                        <span>
                                                            Batas: {formatDateId(item.batas_akhir_lamaran)}
                                                            {expired ? ' (Berakhir)' : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="pt-2.5 border-t border-stroke-card flex items-center justify-end gap-1">
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="brand"
                                                    size="icon-sm"
                                                    title="Pratinjau"
                                                    aria-label={`Pratinjau ${item.posisi_pekerjaan}`}
                                                    onClick={() => setPreviewLowongan(item)}
                                                    prefixIcon={<IconEye size={15} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="warning"
                                                    size="icon-sm"
                                                    title="Edit"
                                                    aria-label={`Edit ${item.posisi_pekerjaan}`}
                                                    onClick={() => openEditDrawer(item)}
                                                    prefixIcon={<IconEdit size={15} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="danger"
                                                    size="icon-sm"
                                                    title="Hapus"
                                                    aria-label={`Hapus ${item.posisi_pekerjaan}`}
                                                    onClick={() => setDeleteTarget(item)}
                                                    prefixIcon={<IconTrash size={15} />}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Pagination Footer (Tailwind) */}
                    {(lowongans?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary">
                            <TailwindPagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                pageSize={perPage}
                                pageSizeOptions={[10, 20, 50, 100]}
                                disabled={tableLoading}
                                onPageChange={(page) => navigateList({ page })}
                                onPageSizeChange={(size) => {
                                    setPerPage(size);
                                    perPageRef.current = size;
                                    navigateList({ per_page: size, page: 1 });
                                }}
                            />
                        </div>
                    )}
                </section>
            </div>

            {/* SLIDE-OVER DRAWER TAMBAH / EDIT LOWONGAN */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px]"
                            onClick={() => !lowonganForm.processing && closeDrawer()}
                        />

                        <aside
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="drawer-lowongan-title"
                            className="relative z-[70] w-full max-w-xl bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col"
                        >
                            <div className="px-5 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <div>
                                    <h3 id="drawer-lowongan-title" className="text-base sm:text-lg font-bold text-content-primary">
                                        {editingLowongan ? 'Edit Lowongan Kerja' : 'Tambah Lowongan Kerja'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Lengkapi detail posisi, perusahaan mitra, kualifikasi, dan link pendaftaran.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    aria-label="Tutup panel"
                                    disabled={lowonganForm.processing}
                                    onClick={closeDrawer}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <form onSubmit={handleSubmitDrawer} className="flex-1 flex flex-col overflow-hidden" noValidate>
                                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="posisi_pekerjaan" className="block text-sm font-medium text-content-primary">
                                                Posisi Pekerjaan <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {lowonganForm.data.posisi_pekerjaan.length}/200
                                            </span>
                                        </div>
                                        <input
                                            id="posisi_pekerjaan"
                                            type="text"
                                            maxLength={200}
                                            value={lowonganForm.data.posisi_pekerjaan}
                                            onChange={(e) => lowonganForm.setData('posisi_pekerjaan', e.target.value)}
                                            placeholder="Contoh: Teknisi Sepeda Motor / Operator Produksi"
                                            className={inputClass(Boolean(lowonganForm.errors.posisi_pekerjaan))}
                                        />
                                        {lowonganForm.errors.posisi_pekerjaan && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {lowonganForm.errors.posisi_pekerjaan}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label htmlFor="nama_perusahaan_mitra" className="block text-sm font-medium text-content-primary">
                                                    Perusahaan Mitra <span className="text-content-negative">*</span>
                                                </label>
                                                <span className="text-xs text-content-tertiary">
                                                    {lowonganForm.data.nama_perusahaan_mitra.length}/200
                                                </span>
                                            </div>
                                            <input
                                                id="nama_perusahaan_mitra"
                                                type="text"
                                                maxLength={200}
                                                value={lowonganForm.data.nama_perusahaan_mitra}
                                                onChange={(e) => lowonganForm.setData('nama_perusahaan_mitra', e.target.value)}
                                                placeholder="Contoh: PT Astra Honda Motor"
                                                className={inputClass(Boolean(lowonganForm.errors.nama_perusahaan_mitra))}
                                            />
                                            {lowonganForm.errors.nama_perusahaan_mitra && (
                                                <p className="mt-1 text-xs font-medium text-content-negative">
                                                    {lowonganForm.errors.nama_perusahaan_mitra}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label htmlFor="lokasi_penempatan" className="block text-sm font-medium text-content-primary">
                                                    Lokasi Penempatan <span className="text-content-negative">*</span>
                                                </label>
                                                <span className="text-xs text-content-tertiary">
                                                    {lowonganForm.data.lokasi_penempatan.length}/200
                                                </span>
                                            </div>
                                            <input
                                                id="lokasi_penempatan"
                                                type="text"
                                                maxLength={200}
                                                value={lowonganForm.data.lokasi_penempatan}
                                                onChange={(e) => lowonganForm.setData('lokasi_penempatan', e.target.value)}
                                                placeholder="Contoh: Purwokerto / Cikarang"
                                                className={inputClass(Boolean(lowonganForm.errors.lokasi_penempatan))}
                                            />
                                            {lowonganForm.errors.lokasi_penempatan && (
                                                <p className="mt-1 text-xs font-medium text-content-negative">
                                                    {lowonganForm.errors.lokasi_penempatan}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label htmlFor="tipe_pekerjaan" className="block text-sm font-medium text-content-primary mb-1.5">
                                                Tipe Pekerjaan <span className="text-content-negative">*</span>
                                            </label>
                                            <CmsSelect
                                                id="tipe_pekerjaan"
                                                value={lowonganForm.data.tipe_pekerjaan}
                                                hasError={Boolean(lowonganForm.errors.tipe_pekerjaan)}
                                                onChange={(val) => lowonganForm.setData('tipe_pekerjaan', val)}
                                                options={TIPE_PEKERJAAN_OPTIONS}
                                            />
                                            {lowonganForm.errors.tipe_pekerjaan && (
                                                <p className="mt-1 text-xs font-medium text-content-negative">
                                                    {lowonganForm.errors.tipe_pekerjaan}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="pendidikan_minimal" className="block text-sm font-medium text-content-primary mb-1.5">
                                                Pendidikan Minimal <span className="text-content-negative">*</span>
                                            </label>
                                            <CmsSelect
                                                id="pendidikan_minimal"
                                                value={lowonganForm.data.pendidikan_minimal}
                                                hasError={Boolean(lowonganForm.errors.pendidikan_minimal)}
                                                onChange={(val) => lowonganForm.setData('pendidikan_minimal', val)}
                                                options={PENDIDIKAN_MINIMAL_OPTIONS}
                                            />
                                            {lowonganForm.errors.pendidikan_minimal && (
                                                <p className="mt-1 text-xs font-medium text-content-negative">
                                                    {lowonganForm.errors.pendidikan_minimal}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="batas_akhir_lamaran" className="block text-sm font-medium text-content-primary mb-1.5">
                                                Batas Lamaran <span className="text-content-negative">*</span>
                                            </label>
                                            <CmsDatePicker
                                                id="batas_akhir_lamaran"
                                                value={lowonganForm.data.batas_akhir_lamaran}
                                                hasError={Boolean(lowonganForm.errors.batas_akhir_lamaran)}
                                                placeholder="Pilih batas lamaran..."
                                                onChange={(val) => lowonganForm.setData('batas_akhir_lamaran', val)}
                                            />
                                            {lowonganForm.errors.batas_akhir_lamaran && (
                                                <p className="mt-1 text-xs font-medium text-content-negative">
                                                    {lowonganForm.errors.batas_akhir_lamaran}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="link_pendaftaran" className="block text-sm font-medium text-content-primary">
                                                Link Pendaftaran <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {lowonganForm.data.link_pendaftaran.length}/500
                                            </span>
                                        </div>
                                        <input
                                            id="link_pendaftaran"
                                            type="url"
                                            maxLength={500}
                                            value={lowonganForm.data.link_pendaftaran}
                                            onChange={(e) => lowonganForm.setData('link_pendaftaran', e.target.value)}
                                            placeholder="https://forms.gle/... atau https://rekrutmen.perusahaan.co.id"
                                            className={inputClass(Boolean(lowonganForm.errors.link_pendaftaran))}
                                        />
                                        {lowonganForm.errors.link_pendaftaran && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {lowonganForm.errors.link_pendaftaran}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="deskripsi_pekerjaan" className="block text-sm font-medium text-content-primary">
                                                Deskripsi &amp; Kualifikasi Pekerjaan <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {lowonganForm.data.deskripsi_pekerjaan.length}/10000
                                            </span>
                                        </div>
                                        <textarea
                                            id="deskripsi_pekerjaan"
                                            rows={6}
                                            maxLength={10000}
                                            value={lowonganForm.data.deskripsi_pekerjaan}
                                            onChange={(e) => lowonganForm.setData('deskripsi_pekerjaan', e.target.value)}
                                            placeholder="Tuliskan deskripsi tugas, persyaratan khusus, atau berkas yang perlu disiapkan pelamar..."
                                            className={textareaClass(Boolean(lowonganForm.errors.deskripsi_pekerjaan))}
                                        />
                                        {lowonganForm.errors.deskripsi_pekerjaan && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {lowonganForm.errors.deskripsi_pekerjaan}
                                            </p>
                                        )}
                                    </div>

                                    <label className="flex items-center gap-3 p-3 rounded-lg border border-stroke-card bg-surface-secondary/50 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(lowonganForm.data.status_aktif)}
                                            onChange={(e) => lowonganForm.setData('status_aktif', e.target.checked)}
                                            className="w-4 h-4 rounded border-stroke-input text-brand-600 focus:ring-brand-500/25"
                                        />
                                        <div>
                                            <span className="block text-sm font-medium text-content-primary">
                                                Tayangkan Lowongan (Status Aktif)
                                            </span>
                                            <span className="block text-xs text-content-secondary">
                                                Nonaktifkan jika kuota sudah penuh atau lowongan ditutup sementara.
                                            </span>
                                        </div>
                                    </label>
                                </div>

                                <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                    <CmsButton
                                        type="button"
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={lowonganForm.processing}
                                        onClick={closeDrawer}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={lowonganForm.processing}
                                    >
                                        {lowonganForm.processing
                                            ? 'Menyimpan...'
                                            : editingLowongan
                                                ? 'Simpan Perubahan'
                                                : 'Simpan Lowongan'}
                                    </CmsButton>
                                </div>
                            </form>
                        </aside>
                    </div>,
                    document.body
                )}

            {/* MODAL PRATINJAU LOWONGAN KERJA */}
            {previewLowongan &&
                createPortal(
                    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
                        <div
                            className="fixed inset-0 bg-brand-900/40 backdrop-blur-[1px]"
                            onClick={() => setPreviewLowongan(null)}
                        />

                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-preview-lowongan-title"
                            className="relative z-[80] w-full max-w-lg bg-surface-primary rounded-xl border border-stroke-card shadow-2xl overflow-hidden"
                        >
                            <div className="px-5 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-semibold">
                                        {previewLowongan.tipe_pekerjaan}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                            previewLowongan.status_aktif
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-surface-secondary text-content-secondary border-stroke-card'
                                        }`}
                                    >
                                        {previewLowongan.status_aktif ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    aria-label="Tutup pratinjau"
                                    onClick={() => setPreviewLowongan(null)}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                                <div>
                                    <h3 id="modal-preview-lowongan-title" className="text-lg font-bold text-content-primary">
                                        {previewLowongan.posisi_pekerjaan}
                                    </h3>
                                    <p className="text-sm font-medium text-brand-600 mt-0.5 flex items-center gap-1.5">
                                        <IconBuilding size={15} />
                                        <span>{previewLowongan.nama_perusahaan_mitra}</span>
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-surface-secondary border border-stroke-card text-xs">
                                    <div>
                                        <span className="text-content-tertiary block">Lokasi</span>
                                        <span className="font-semibold text-content-primary mt-0.5 block">
                                            {previewLowongan.lokasi_penempatan}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-content-tertiary block">Pendidikan Min.</span>
                                        <span className="font-semibold text-content-primary mt-0.5 block">
                                            {previewLowongan.pendidikan_minimal}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-content-tertiary block">Batas Lamaran</span>
                                        <span className="font-semibold text-content-primary mt-0.5 block">
                                            {formatDateId(previewLowongan.batas_akhir_lamaran)}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-content-tertiary mb-1.5">
                                        Deskripsi &amp; Kualifikasi
                                    </h4>
                                    <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-line">
                                        {previewLowongan.deskripsi_pekerjaan}
                                    </p>
                                </div>

                                {previewLowongan.link_pendaftaran && (
                                    <div className="pt-1">
                                        <a
                                            href={previewLowongan.link_pendaftaran}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline break-all"
                                        >
                                            <IconExternalLink size={14} className="shrink-0" />
                                            <span>{previewLowongan.link_pendaftaran}</span>
                                        </a>
                                    </div>
                                )}
                            </div>

                            <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2">
                                <CmsButton
                                    type="button"
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={() => setPreviewLowongan(null)}
                                >
                                    Tutup
                                </CmsButton>
                                <CmsButton
                                    type="button"
                                    hierarchy="primary"
                                    size="md"
                                    prefixIcon={<IconEdit size={15} />}
                                    onClick={() => {
                                        const target = previewLowongan;
                                        setPreviewLowongan(null);
                                        openEditDrawer(target);
                                    }}
                                >
                                    Edit Lowongan
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* MODAL KONFIRMASI HAPUS LOWONGAN */}
            {deleteTarget &&
                createPortal(
                    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                        <div
                            className="fixed inset-0 bg-brand-900/40 backdrop-blur-[1px]"
                            onClick={() => !deleting && setDeleteTarget(null)}
                        />

                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-hapus-lowongan-title"
                            className="relative z-[80] w-full max-w-md bg-surface-primary rounded-xl border border-stroke-card shadow-2xl overflow-hidden"
                        >
                            <div className="p-5 space-y-3">
                                <div className="w-10 h-10 rounded-lg bg-negative-100 text-content-negative flex items-center justify-center">
                                    <IconTrash size={20} />
                                </div>
                                <h3 id="modal-hapus-lowongan-title" className="text-base font-bold text-content-primary">
                                    Hapus Lowongan Kerja?
                                </h3>
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Lowongan{' '}
                                    <span className="font-semibold text-content-primary">
                                        {deleteTarget.posisi_pekerjaan}
                                    </span>{' '}
                                    di <span className="font-semibold text-content-primary">{deleteTarget.nama_perusahaan_mitra}</span>{' '}
                                    akan dihapus permanen dari papan lowongan kerja BKK.
                                </p>
                            </div>

                            <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                <CmsButton
                                    type="button"
                                    hierarchy="secondary"
                                    size="md"
                                    disabled={deleting}
                                    onClick={() => setDeleteTarget(null)}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    type="button"
                                    hierarchy="primary"
                                    tone="danger"
                                    size="md"
                                    loading={deleting}
                                    onClick={handleConfirmDelete}
                                >
                                    {deleting ? 'Menghapus...' : 'Hapus'}
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
