import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconCalendar,
    IconClock,
    IconEdit,
    IconEye,
    IconMapPin,
    IconPhoto,
    IconPlus,
    IconRefresh,
    IconSearch,
    IconTags,
    IconTrash,
    IconUsers,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import ImageDropzoneField from '@/Components/Admin/ImageDropzoneField';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import CategoryManagerDrawer from '@/Components/Admin/CategoryManagerDrawer';
import EmptyState from '@/Components/EmptyState';

function KesiswaanThumbnail({ src, alt, className = 'w-14 h-10 rounded-md' }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    return (
        <div className={`${className} border border-stroke-card bg-surface-secondary overflow-hidden flex items-center justify-center shrink-0`}>
            {src && !failed ? (
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-full object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                <IconPhoto size={18} className="text-content-disabled" />
            )}
        </div>
    );
}

/**
 * Halaman CMS Ekstrakurikuler & OSIS (Kesiswaan)
 * Dilengkapi pengelolaan kategori dinamis (CategoryManagerDrawer & Inline Quick-Add).
 */
export default function KesiswaanIndex({
    title,
    kegiatans,
    kategoris = [],
    header,
    counts = {},
    filters = {},
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [activeTab, setActiveTab] = useState(filters.kategori ?? 'semua');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'semua');
    const [perPage, setPerPage] = useState(Number(filters.per_page || kegiatans?.per_page || 10));
    const [tableLoading, setTableLoading] = useState(false);

    const isFirstRender = useRef(true);
    const perPageRef = useRef(perPage);
    perPageRef.current = perPage;

    // Modal & Drawer State
    const [kategoriDrawerOpen, setKategoriDrawerOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [previewTarget, setPreviewTarget] = useState(null);

    // Inline Quick-Add Kategori State
    const [quickAddKategoriOpen, setQuickAddKategoriOpen] = useState(false);
    const [pendingSelectKatName, setPendingSelectKatName] = useState('');
    const quickKategoriForm = useForm({
        nama_kategori: '',
    });

    const form = useForm({
        _method: 'post',
        kategori_kesiswaan_id: '',
        nama_kegiatan: '',
        deskripsi: '',
        jadwal_lokasi: '',
        foto_sampul: null,
        urutan: 1,
        is_aktif: true,
    });

    const [fotoPreviewUrl, setFotoPreviewUrl] = useState('');
    useEffect(() => {
        if (!form.data.foto_sampul) {
            setFotoPreviewUrl(editingItem?.foto_sampul || '');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(form.data.foto_sampul);
        setFotoPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.foto_sampul, editingItem?.foto_sampul]);

    // Otomatis pilih kategori yang baru dibuat lewat inline quick-add
    useEffect(() => {
        if (!pendingSelectKatName) return;
        const match = kategoris.find(
            (kat) => kat.nama_kategori.toLowerCase() === pendingSelectKatName.toLowerCase()
        );
        if (match) {
            form.setData('kategori_kesiswaan_id', String(match.id));
            setPendingSelectKatName('');
        }
    }, [kategoris, pendingSelectKatName]);

    const rows = kegiatans?.data || [];
    const hasActiveFilters = Boolean(search || activeTab !== 'semua' || statusFilter !== 'semua');

    const applyFilters = (overrides = {}) => {
        setTableLoading(true);
        const nextPerPage = overrides.per_page ?? perPageRef.current;
        const currentTab = overrides.kategori !== undefined ? overrides.kategori : activeTab;
        const currentStatus = overrides.status !== undefined ? overrides.status : statusFilter;

        const nextFilters = {
            search: (overrides.search !== undefined ? overrides.search : search).trim() || undefined,
            kategori: currentTab !== 'semua' ? currentTab : undefined,
            status: currentStatus !== 'semua' ? currentStatus : undefined,
            per_page: nextPerPage !== 10 ? nextPerPage : undefined,
            page: overrides.page !== undefined ? overrides.page : 1,
        };

        router.get('/admin/kesiswaan', nextFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setTableLoading(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            applyFilters({ page: 1 });
        }, 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, statusFilter]);

    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(deleteTarget) || Boolean(previewTarget);
        if (!hasOverlay) return;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key !== 'Escape') return;
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (previewTarget) {
                setPreviewTarget(null);
                return;
            }
            if (drawerOpen && !form.processing) {
                closeDrawer();
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [drawerOpen, form.processing, deleteTarget, deleting, previewTarget]);

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        applyFilters({ kategori: tabKey, page: 1 });
    };

    const resetFilters = () => {
        setSearch('');
        setActiveTab('semua');
        setStatusFilter('semua');
        applyFilters({ search: '', kategori: 'semua', status: 'semua', page: 1 });
    };

    const openCreateDrawer = () => {
        setEditingItem(null);
        setQuickAddKategoriOpen(false);
        quickKategoriForm.reset();
        quickKategoriForm.clearErrors();
        form.reset();
        form.clearErrors();

        // Default kategori ke tab aktif jika berupa ID kategori, atau ke kategori pertama
        const defaultKatId = activeTab !== 'semua'
            ? activeTab
            : (kategoris[0]?.id ? String(kategoris[0].id) : '');

        form.setData({
            _method: 'post',
            kategori_kesiswaan_id: defaultKatId,
            nama_kegiatan: '',
            deskripsi: '',
            jadwal_lokasi: '',
            foto_sampul: null,
            urutan: (kegiatans?.total || 0) + 1,
            is_aktif: true,
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingItem(item);
        setQuickAddKategoriOpen(false);
        quickKategoriForm.reset();
        quickKategoriForm.clearErrors();
        form.clearErrors();
        form.setData({
            _method: 'put',
            kategori_kesiswaan_id: item.kategori_kesiswaan_id ? String(item.kategori_kesiswaan_id) : '',
            nama_kegiatan: item.nama_kegiatan || '',
            deskripsi: item.deskripsi || '',
            jadwal_lokasi: item.jadwal_lokasi || '',
            foto_sampul: null,
            urutan: item.urutan ?? 1,
            is_aktif: Boolean(item.is_aktif),
        });
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setEditingItem(null);
        setQuickAddKategoriOpen(false);
        quickKategoriForm.reset();
        quickKategoriForm.clearErrors();
        form.reset();
        form.clearErrors();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = editingItem
            ? `/admin/kesiswaan/${editingItem.id}`
            : '/admin/kesiswaan';

        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeDrawer(),
        });
    };

    const handleQuickAddKategori = (e) => {
        if (e) e.preventDefault();
        const trimmed = quickKategoriForm.data.nama_kategori.trim();
        if (!trimmed) {
            quickKategoriForm.setError('nama_kategori', 'Nama kategori wajib diisi.');
            return;
        }

        setPendingSelectKatName(trimmed);
        quickKategoriForm.post('/admin/kesiswaan/kategori', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                quickKategoriForm.reset('nama_kategori');
                setQuickAddKategoriOpen(false);
            },
            onError: () => setPendingSelectKatName(''),
        });
    };

    const handleToggle = (item) => {
        router.patch(`/admin/kesiswaan/${item.id}/toggle`, {}, {
            preserveScroll: true,
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        router.delete(`/admin/kesiswaan/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title={title || 'Ekstrakurikuler & OSIS'}
            subtitle="Kelola direktori kegiatan kesiswaan, organisasi OSIS, dan projek penguatan Profil Pelajar Pancasila (P5)."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <CmsButton
                        hierarchy="secondary"
                        size="md"
                        prefixIcon={<IconTags size={16} />}
                        onClick={() => setKategoriDrawerOpen(true)}
                    >
                        Kelola Kategori ({kategoris.length})
                    </CmsButton>
                    <CmsButton
                        hierarchy="primary"
                        size="md"
                        prefixIcon={<IconPlus size={16} />}
                        onClick={openCreateDrawer}
                    >
                        Tambah Kegiatan
                    </CmsButton>
                </div>
            }
        >
            <div className="space-y-5 text-content-primary">
                {/* CARD 1: Header Halaman Publik */}
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Ekstrakurikuler & OSIS)"
                    description="Judul utama dan teks pengantar di atas direktori kegiatan kesiswaan portal publik."
                    header={header}
                    submitUrl="/admin/kesiswaan/header"
                    judulPlaceholder="Masukkan judul header kegiatan kesiswaan..."
                />

                {/* CARD 2: Katalog Data Kegiatan Kesiswaan */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    {/* Header Card & Counter */}
                    <div className="px-5 py-4 border-b border-stroke-card flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-bold text-content-primary">
                                Daftar Kegiatan Kesiswaan
                            </h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Menampilkan {kegiatans?.from ?? 0}-{kegiatans?.to ?? 0} dari {kegiatans?.total ?? 0} agenda kesiswaan
                            </p>
                        </div>
                    </div>

                    {/* Tab Kategori Kesiswaan (Dinamis dari Database) */}
                    <div className="px-5 pt-3 pb-0 bg-surface-primary border-b border-stroke-card flex items-center gap-1 overflow-x-auto">
                        <button
                            type="button"
                            onClick={() => handleTabChange('semua')}
                            className={`pb-3 px-3 text-sm font-semibold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
                                activeTab === 'semua'
                                    ? 'border-brand-500 text-brand-600'
                                    : 'border-transparent text-content-secondary hover:text-content-primary'
                            }`}
                        >
                            <span>Semua Kegiatan</span>
                            <span
                                className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                    activeTab === 'semua'
                                        ? 'bg-brand-50 text-brand-600 border border-brand-200'
                                        : 'bg-surface-secondary text-content-tertiary'
                                }`}
                            >
                                {counts.total || kegiatans?.total || 0}
                            </span>
                        </button>

                        {kategoris.map((kat) => {
                            const isActive = activeTab === String(kat.id);
                            return (
                                <button
                                    key={kat.id}
                                    type="button"
                                    onClick={() => handleTabChange(String(kat.id))}
                                    className={`pb-3 px-3 text-sm font-semibold border-b-2 transition whitespace-nowrap flex items-center gap-2 ${
                                        isActive
                                            ? 'border-brand-500 text-brand-600'
                                            : 'border-transparent text-content-secondary hover:text-content-primary'
                                    }`}
                                >
                                    <span>{kat.nama_kategori}</span>
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                            isActive
                                                ? 'bg-brand-50 text-brand-600 border border-brand-200'
                                                : 'bg-surface-secondary text-content-tertiary'
                                        }`}
                                    >
                                        {kat.kegiatan_kesiswaans_count ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Toolbar Pencarian & Filter Status */}
                    <div className="px-5 py-3.5 bg-surface-primary border-b border-stroke-card flex flex-wrap items-center gap-2.5">
                        <div className="relative flex-1 min-w-[220px]">
                            <IconSearch
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama kegiatan, deskripsi, atau jadwal..."
                                className="w-full h-10 pl-9 pr-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter status kegiatan"
                            className="h-10 pl-3 pr-8 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                        >
                            <option value="semua">Semua Status</option>
                            <option value="aktif">Aktif</option>
                            <option value="nonaktif">Nonaktif</option>
                        </select>

                        {hasActiveFilters && (
                            <CmsButton
                                hierarchy="secondary"
                                size="md"
                                prefixIcon={<IconRefresh size={16} />}
                                onClick={resetFilters}
                            >
                                Reset
                            </CmsButton>
                        )}
                    </div>

                    {/* Tabel Data */}
                    <div className={`overflow-x-auto ${tableLoading ? 'opacity-60' : ''}`}>
                        {rows.length === 0 ? (
                            <EmptyState
                                compact
                                title={hasActiveFilters ? 'Kegiatan Tidak Ditemukan' : 'Belum Ada Kegiatan Kesiswaan'}
                                description={
                                    hasActiveFilters
                                        ? 'Tidak ada kegiatan yang sesuai dengan kata kunci pencarian atau kategori yang dipilih.'
                                        : 'Mulai tambahkan kegiatan ekstrakurikuler, kepengurusan OSIS, atau agenda kokurikuler P5.'
                                }
                                actionText={hasActiveFilters ? 'Reset Pencarian' : 'Tambah Kegiatan Pertama'}
                                actionIcon={hasActiveFilters ? <IconRefresh size={15} /> : <IconPlus size={15} />}
                                actionVariant="outline"
                                onAction={hasActiveFilters ? resetFilters : openCreateDrawer}
                                className="py-10 sm:py-12 px-4"
                            />
                        ) : (
                            <table className="w-full text-left text-sm text-content-secondary">
                                <thead className="bg-surface-secondary text-content-secondary text-xs font-semibold uppercase tracking-wider border-b border-stroke-card">
                                    <tr>
                                        <th className="py-3 px-5">Nama Kegiatan & Deskripsi</th>
                                        <th className="py-3 px-4">Kategori</th>
                                        <th className="py-3 px-4">Jadwal & Lokasi</th>
                                        <th className="py-3 px-4 text-center">Urutan</th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                        <th className="py-3 px-5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {rows.map((item) => {
                                        const kategoriNama = item.kategori_kesiswaan?.nama_kategori || item.kategori || 'Umum';
                                        return (
                                            <tr key={item.id} className="hover:bg-surface-secondary/60 transition">
                                                {/* Nama & Deskripsi */}
                                                <td className="py-3.5 px-5 align-top min-w-[260px]">
                                                    <div className="flex items-start gap-3">
                                                        <KesiswaanThumbnail
                                                            src={item.foto_sampul}
                                                            alt={item.nama_kegiatan}
                                                            className="w-14 h-10 rounded-md mt-0.5"
                                                        />
                                                        <div className="min-w-0">
                                                            <button
                                                                type="button"
                                                                onClick={() => setPreviewTarget(item)}
                                                                className="text-left text-sm font-semibold text-content-primary hover:text-brand-600 hover:underline focus:outline-none block truncate"
                                                            >
                                                                {item.nama_kegiatan}
                                                            </button>
                                                            <p className="text-xs text-content-secondary mt-1 line-clamp-2 leading-relaxed">
                                                                {item.deskripsi}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Kategori Badge */}
                                                <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-600 border border-brand-200">
                                                        {kategoriNama}
                                                    </span>
                                                </td>

                                                {/* Jadwal & Lokasi */}
                                                <td className="py-3.5 px-4 align-top min-w-[180px]">
                                                    <div className="text-xs text-content-secondary leading-relaxed">
                                                        {item.jadwal_lokasi || '-'}
                                                    </div>
                                                </td>

                                                {/* Urutan */}
                                                <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                                                    <span className="text-xs font-semibold text-content-primary">
                                                        {item.urutan}
                                                    </span>
                                                </td>

                                                {/* Status Toggle */}
                                                <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggle(item)}
                                                        title="Klik untuk mengubah status aktif"
                                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                                                            item.is_aktif
                                                                ? 'bg-positive-100 text-content-positive border-positive-500/30 hover:bg-positive-200'
                                                                : 'bg-surface-secondary text-content-tertiary border-stroke-card hover:bg-surface-tertiary'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                item.is_aktif ? 'bg-positive-600' : 'bg-content-disabled'
                                                            }`}
                                                        />
                                                        {item.is_aktif ? 'Aktif' : 'Nonaktif'}
                                                    </button>
                                                </td>

                                                {/* Aksi */}
                                                <td className="py-3.5 px-5 align-top whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center justify-end gap-1">
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="brand"
                                                            size="icon-sm"
                                                            title="Lihat detail"
                                                            aria-label={`Lihat detail ${item.nama_kegiatan}`}
                                                            onClick={() => setPreviewTarget(item)}
                                                            prefixIcon={<IconEye size={16} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="warning"
                                                            size="icon-sm"
                                                            title="Edit kegiatan"
                                                            aria-label={`Edit ${item.nama_kegiatan}`}
                                                            onClick={() => openEditDrawer(item)}
                                                            prefixIcon={<IconEdit size={16} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="danger"
                                                            size="icon-sm"
                                                            title="Hapus kegiatan"
                                                            aria-label={`Hapus ${item.nama_kegiatan}`}
                                                            onClick={() => setDeleteTarget(item)}
                                                            prefixIcon={<IconTrash size={16} />}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Footer Pagination */}
                    {(kegiatans?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 bg-surface-primary border-t border-stroke-card">
                            <TailwindPagination
                                theme="hifi"
                                currentPage={kegiatans?.current_page || 1}
                                totalPages={kegiatans?.last_page || 1}
                                pageSize={perPage}
                                onPageChange={(page) => applyFilters({ page })}
                                onPageSizeChange={(nextSize) => {
                                    setPerPage(nextSize);
                                    perPageRef.current = nextSize;
                                    applyFilters({ per_page: nextSize, page: 1 });
                                }}
                                disabled={tableLoading}
                            />
                        </div>
                    )}
                </section>
            </div>

            {/* Slide-Over Drawer Tambah / Edit Kegiatan Kesiswaan */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1.5px] transition-opacity"
                            onClick={() => !form.processing && closeDrawer()}
                        />
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="kesiswaan-drawer-title"
                            className="relative z-10 w-full max-w-lg bg-surface-primary h-full border-l border-stroke-card flex flex-col shadow-2xl"
                        >
                            {/* Drawer Header */}
                            <div className="px-6 py-4 border-b border-stroke-card flex items-start justify-between gap-3 shrink-0">
                                <div>
                                    <h3
                                        id="kesiswaan-drawer-title"
                                        className="text-base sm:text-lg font-bold text-content-primary"
                                    >
                                        {editingItem ? 'Edit Kegiatan Kesiswaan' : 'Tambah Kegiatan Kesiswaan'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Lengkapi profil kegiatan kesiswaan agar tampil rapi di halaman publik.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    disabled={form.processing}
                                    onClick={closeDrawer}
                                    aria-label="Tutup panel"
                                    prefixIcon={<IconX size={16} />}
                                />
                            </div>

                            {/* Drawer Form Body */}
                            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-content-primary">
                                    {/* Alert jika belum ada kategori */}
                                    {kategoris.length === 0 && !quickAddKategoriOpen && (
                                        <div className="p-3.5 rounded-lg border border-warning-500/40 bg-warning-100 text-xs text-content-warning flex flex-wrap items-center justify-between gap-2">
                                            <span>Belum ada kategori. Tambahkan satu terlebih dahulu.</span>
                                            <button
                                                type="button"
                                                onClick={() => setQuickAddKategoriOpen(true)}
                                                className="font-semibold underline text-content-warning hover:opacity-80"
                                            >
                                                + Buat Kategori Sekarang
                                            </button>
                                        </div>
                                    )}

                                    {/* Kategori Kegiatan + Quick Add */}
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label
                                                htmlFor="kategori_kesiswaan_id"
                                                className="block text-sm font-medium text-content-primary"
                                            >
                                                Kategori Kegiatan <span className="text-content-negative">*</span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    quickKategoriForm.clearErrors();
                                                    setQuickAddKategoriOpen((prev) => !prev);
                                                }}
                                                className="text-xs font-semibold text-brand-500 hover:text-brand-600 hover:underline"
                                            >
                                                {quickAddKategoriOpen ? 'Tutup' : '+ Kategori baru'}
                                            </button>
                                        </div>

                                        {/* Inline Quick Add Kategori Form */}
                                        {quickAddKategoriOpen && (
                                            <div className="mb-2.5 p-3.5 rounded-xl border border-brand-200 bg-brand-50/60 space-y-2.5">
                                                <p className="text-xs font-semibold text-content-primary">
                                                    Tambah Kategori Baru
                                                </p>
                                                <input
                                                    type="text"
                                                    maxLength={100}
                                                    value={quickKategoriForm.data.nama_kategori}
                                                    onChange={(e) => quickKategoriForm.setData('nama_kategori', e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleQuickAddKategori(e);
                                                        }
                                                    }}
                                                    placeholder="Masukkan nama kategori baru..."
                                                    className="w-full h-8 px-2.5 text-xs rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                                />
                                                {quickKategoriForm.errors.nama_kategori && (
                                                    <p className="text-xs font-medium text-content-negative">
                                                        {quickKategoriForm.errors.nama_kategori}
                                                    </p>
                                                )}
                                                <div className="flex items-center justify-end gap-2 pt-0.5">
                                                    <CmsButton
                                                        hierarchy="secondary"
                                                        size="sm"
                                                        onClick={() => {
                                                            setQuickAddKategoriOpen(false);
                                                            quickKategoriForm.reset();
                                                        }}
                                                    >
                                                        Batal
                                                    </CmsButton>
                                                    <CmsButton
                                                        hierarchy="primary"
                                                        size="sm"
                                                        loading={quickKategoriForm.processing}
                                                        onClick={handleQuickAddKategori}
                                                    >
                                                        Simpan
                                                    </CmsButton>
                                                </div>
                                            </div>
                                        )}

                                        <select
                                            id="kategori_kesiswaan_id"
                                            value={form.data.kategori_kesiswaan_id}
                                            disabled={kategoris.length === 0}
                                            onChange={(e) => form.setData('kategori_kesiswaan_id', e.target.value)}
                                            className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary disabled:bg-surface-secondary disabled:text-content-disabled shadow-xs transition focus:outline-none ${
                                                form.errors.kategori_kesiswaan_id
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        >
                                            <option value="">Pilih kategori...</option>
                                            {kategoris.map((kat) => (
                                                <option key={kat.id} value={String(kat.id)}>
                                                    {kat.nama_kategori}
                                                </option>
                                            ))}
                                        </select>
                                        {form.errors.kategori_kesiswaan_id && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.kategori_kesiswaan_id}
                                            </p>
                                        )}
                                    </div>

                                    {/* Nama Kegiatan */}
                                    <div>
                                        <label
                                            htmlFor="kesiswaan-nama"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Nama Kegiatan <span className="text-content-negative">*</span>
                                        </label>
                                        <input
                                            id="kesiswaan-nama"
                                            type="text"
                                            value={form.data.nama_kegiatan}
                                            onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                            placeholder="Contoh: Gerakan Pramuka (Gugus Depan)"
                                            className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.nama_kegiatan
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.nama_kegiatan && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.nama_kegiatan}
                                            </p>
                                        )}
                                    </div>

                                    {/* Deskripsi Kegiatan */}
                                    <div>
                                        <label
                                            htmlFor="kesiswaan-deskripsi"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Deskripsi Kegiatan <span className="text-content-negative">*</span>
                                        </label>
                                        <textarea
                                            id="kesiswaan-deskripsi"
                                            rows={3}
                                            value={form.data.deskripsi}
                                            onChange={(e) => form.setData('deskripsi', e.target.value)}
                                            placeholder="Jelaskan tujuan, visi, atau aktivitas utama kegiatan ini..."
                                            className={`w-full px-3 py-2 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.deskripsi
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.deskripsi && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.deskripsi}
                                            </p>
                                        )}
                                    </div>

                                    {/* Jadwal & Lokasi Pelaksanaan */}
                                    <div>
                                        <label
                                            htmlFor="kesiswaan-jadwal"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Jadwal & Lokasi Pelaksanaan
                                        </label>
                                        <input
                                            id="kesiswaan-jadwal"
                                            type="text"
                                            value={form.data.jadwal_lokasi}
                                            onChange={(e) => form.setData('jadwal_lokasi', e.target.value)}
                                            placeholder="Contoh: Setiap Jumat (13.30 – 15.30 WIB), Lapangan Sekolah"
                                            className="w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                        />
                                    </div>

                                    {/* Urutan & Checkbox Aktif */}
                                    <div className="grid grid-cols-2 gap-4 pt-1">
                                        <div>
                                            <label
                                                htmlFor="kesiswaan-urutan"
                                                className="block text-sm font-medium text-content-primary mb-1"
                                            >
                                                Nomor Urutan
                                            </label>
                                            <input
                                                id="kesiswaan-urutan"
                                                type="number"
                                                min={1}
                                                value={form.data.urutan}
                                                onChange={(e) => form.setData('urutan', e.target.value)}
                                                className="w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                            />
                                        </div>

                                        <div className="flex items-center pt-6">
                                            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={form.data.is_aktif}
                                                    onChange={(e) => form.setData('is_aktif', e.target.checked)}
                                                    className="w-4 h-4 rounded border-stroke-input text-brand-600 focus:ring-brand-500/20"
                                                />
                                                <span className="text-sm font-medium text-content-primary">
                                                    Aktifkan di Web
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Foto Sampul / Dokumentasi Kegiatan (Standar ImageDropzoneField) */}
                                    <div>
                                        <ImageDropzoneField
                                            id="foto_sampul_kesiswaan"
                                            label="Foto Sampul Kegiatan (16:9)"
                                            helperText="Rasio lanskap 16:9 (disarankan 1280 × 720 px) · JPG, PNG, WebP · Maks. 3 MB"
                                            aspectClass="aspect-video"
                                            previewMaxWidthClass="max-w-[320px]"
                                            previewUrl={fotoPreviewUrl}
                                            selectedFile={form.data.foto_sampul}
                                            serverError={form.errors.foto_sampul}
                                            onFileSelect={(file) => form.setData('foto_sampul', file)}
                                            onClearFile={() => form.setData('foto_sampul', null)}
                                        />
                                    </div>
                                </div>

                                {/* Drawer Footer */}
                                <div className="px-6 py-4 bg-surface-secondary border-t border-stroke-card flex items-center justify-end gap-2 shrink-0">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={form.processing}
                                        onClick={closeDrawer}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={form.processing}
                                        disabled={form.processing || kategoris.length === 0}
                                    >
                                        {editingItem ? 'Perbarui Kegiatan' : 'Simpan Kegiatan'}
                                    </CmsButton>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Modal Pratinjau / Detail Kegiatan */}
            {previewTarget &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                        onClick={() => setPreviewTarget(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="preview-kesiswaan-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-lg bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="px-6 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <h3
                                    id="preview-kesiswaan-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Detail Kegiatan Kesiswaan
                                </h3>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={() => setPreviewTarget(null)}
                                    aria-label="Tutup pratinjau"
                                    prefixIcon={<IconX size={16} />}
                                />
                            </div>

                            <div className="p-6 overflow-y-auto space-y-4 text-sm text-content-primary">
                                {previewTarget.foto_sampul && (
                                    <KesiswaanThumbnail
                                        src={previewTarget.foto_sampul}
                                        alt={previewTarget.nama_kegiatan}
                                        className="aspect-video w-full rounded-lg"
                                    />
                                )}

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Nama Kegiatan
                                    </span>
                                    <p className="text-base font-bold text-content-primary mt-0.5">
                                        {previewTarget.nama_kegiatan}
                                    </p>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Kategori
                                    </span>
                                    <div className="mt-1">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-600 border border-brand-200">
                                            {previewTarget.kategori_kesiswaan?.nama_kategori || previewTarget.kategori || 'Umum'}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Deskripsi
                                    </span>
                                    <p className="text-content-secondary mt-1 leading-relaxed whitespace-pre-line">
                                        {previewTarget.deskripsi}
                                    </p>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Jadwal & Lokasi Pelaksanaan
                                    </span>
                                    <p className="text-content-secondary mt-1 leading-relaxed">
                                        {previewTarget.jadwal_lokasi || '-'}
                                    </p>
                                </div>

                                <div className="pt-2 flex items-center gap-3">
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Status:
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                            previewTarget.is_aktif
                                                ? 'bg-positive-100 text-content-positive border-positive-500/30'
                                                : 'bg-surface-secondary text-content-tertiary border-stroke-card'
                                        }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                previewTarget.is_aktif ? 'bg-positive-600' : 'bg-content-disabled'
                                            }`}
                                        />
                                        {previewTarget.is_aktif ? 'Aktif Tayang' : 'Nonaktif'}
                                    </span>
                                    <span className="text-xs text-content-tertiary">
                                        Urutan #{previewTarget.urutan}
                                    </span>
                                </div>
                            </div>

                            <div className="px-6 py-3.5 border-t border-stroke-card bg-surface-secondary flex justify-end">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="sm"
                                    onClick={() => setPreviewTarget(null)}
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
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                        onClick={() => !deleting && setDeleteTarget(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="kesiswaan-delete-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-md bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl"
                        >
                            <div className="px-5 py-3.5 border-b border-stroke-card">
                                <h3
                                    id="kesiswaan-delete-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Hapus Kegiatan Kesiswaan?
                                </h3>
                            </div>
                            <div className="p-5 space-y-4">
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Apakah Anda yakin ingin menghapus{' '}
                                    <span className="font-semibold text-content-primary">
                                        "{deleteTarget.nama_kegiatan}"
                                    </span>? Tindakan ini tidak dapat dibatalkan.
                                </p>
                                <div className="flex items-center justify-end gap-2 pt-2">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={deleting}
                                        onClick={() => setDeleteTarget(null)}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        hierarchy="primary"
                                        tone="danger"
                                        size="md"
                                        loading={deleting}
                                        onClick={confirmDelete}
                                    >
                                        Hapus Sekarang
                                    </CmsButton>
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Drawer Kelola Kategori Kesiswaan */}
            <CategoryManagerDrawer
                open={kategoriDrawerOpen}
                onClose={() => setKategoriDrawerOpen(false)}
                title="Kelola Kategori Kesiswaan"
                subtitle="Tambah, ubah nama, atau hapus kategori kegiatan kesiswaan."
                itemLabel="kegiatan"
                countKey="kegiatan_kesiswaans_count"
                kategoris={kategoris}
                baseUrl="/admin/kesiswaan/kategori"
                onSelectFilter={(katId) => {
                    handleTabChange(String(katId));
                }}
            />
        </AdminLayout>
    );
}
