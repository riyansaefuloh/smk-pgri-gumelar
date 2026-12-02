import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconBuildingFactory2,
    IconEdit,
    IconEye,
    IconLayoutGrid,
    IconList,
    IconPlus,
    IconRefresh,
    IconSearch,
    IconTrash,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import ImageDropzoneField from '@/Components/Admin/ImageDropzoneField';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import EmptyState from '@/Components/EmptyState';

function inputClass(hasError) {
    return `w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;
}

function MitraLogoThumbnail({ src, alt, className = 'w-14 h-10 rounded-md' }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    return (
        <div
            className={`${className} border border-stroke-card bg-white overflow-hidden flex items-center justify-center shrink-0 p-1`}
        >
            {src && !failed ? (
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-full object-contain"
                    onError={() => setFailed(true)}
                />
            ) : (
                <IconBuildingFactory2 size={18} className="text-content-disabled" />
            )}
        </div>
    );
}

/**
 * Halaman Pengelolaan Mitra Industri (DUDI) - Job Center & BKK
 * - Header Halaman Publik (collapsible & simpan mandiri)
 * - Katalog Tabel / Galeri Grid, Pencarian, Pagination, Slide-Over Drawer, Modal Pratinjau & Hapus
 */
export default function MitraDudiIndex({ title, mitras, header, totalMitra = 0, filters }) {
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'
    const [tableLoading, setTableLoading] = useState(false);

    // Pencarian & Pagination
    const [search, setSearch] = useState(filters?.search || '');
    const [perPage, setPerPage] = useState(Number(filters?.per_page) || 10);
    const perPageRef = useRef(perPage);
    const isFirstRender = useRef(true);

    // Overlay States
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingMitra, setEditingMitra] = useState(null);
    const [previewMitra, setPreviewMitra] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Form Tambah / Edit Mitra DUDI
    const mitraForm = useForm({
        _method: 'post',
        nama_mitra_industri: '',
        urutan_tampil: '0',
        logo_mitra_industri: null,
    });

    const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
    useEffect(() => {
        if (!mitraForm.data.logo_mitra_industri) {
            setLogoPreviewUrl(editingMitra?.logo_mitra_industri || '');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(mitraForm.data.logo_mitra_industri);
        setLogoPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [mitraForm.data.logo_mitra_industri, editingMitra?.logo_mitra_industri]);

    // Lock body scroll & Escape handler
    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(previewMitra) || Boolean(deleteTarget);
        document.body.style.overflow = hasOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [drawerOpen, previewMitra, deleteTarget]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (previewMitra) {
                setPreviewMitra(null);
                return;
            }
            if (drawerOpen && !mitraForm.processing) {
                closeDrawer();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [drawerOpen, previewMitra, deleteTarget, deleting, mitraForm.processing]);

    const navigateList = (overrides = {}, { replace = false } = {}) => {
        const params = {
            search: overrides.search !== undefined ? overrides.search : search.trim(),
            per_page: overrides.per_page !== undefined ? overrides.per_page : perPageRef.current,
            page: overrides.page !== undefined ? overrides.page : 1,
        };
        if (!params.search) {
            delete params.search;
        }
        router.get('/admin/mitra-dudi', params, {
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

    const openCreateDrawer = () => {
        setEditingMitra(null);
        mitraForm.clearErrors();
        mitraForm.setData({
            _method: 'post',
            nama_mitra_industri: '',
            urutan_tampil: '0',
            logo_mitra_industri: null,
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingMitra(item);
        mitraForm.clearErrors();
        mitraForm.setData({
            _method: 'put',
            nama_mitra_industri: item.nama_mitra_industri || '',
            urutan_tampil: String(item.urutan_tampil ?? 0),
            logo_mitra_industri: null,
        });
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setEditingMitra(null);
        mitraForm.reset();
        mitraForm.clearErrors();
    };

    const handleSubmitDrawer = (e) => {
        e.preventDefault();
        const url = editingMitra ? `/admin/mitra-dudi/${editingMitra.id}` : '/admin/mitra-dudi';
        mitraForm.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeDrawer(),
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/mitra-dudi/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setDeleting(false),
        });
    };

    const items = mitras?.data || [];
    const currentPage = mitras?.current_page || 1;
    const totalPages = mitras?.last_page || 1;

    const hasActiveFilters = Boolean(search.trim());

    return (
        <AdminLayout
            title={title || 'Mitra Industri (DUDI)'}
            subtitle="Kelola daftar perusahaan dan mitra industri dunia usaha serta dunia kerja (DUDI) yang bekerja sama dengan sekolah."
            headerActions={
                <CmsButton
                    hierarchy="primary"
                    size="md"
                    prefixIcon={<IconPlus size={16} />}
                    onClick={openCreateDrawer}
                >
                    Tambah Mitra DUDI
                </CmsButton>
            }
        >
            <div className="space-y-5 text-content-primary">
                {/* CARD 1: Header Halaman Publik (Word-Chip Highlight & Mandiri) */}
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Mitra Industri / DUDI)"
                    description="Judul utama dan teks pengantar di atas halaman publik kemitraan industri (DUDI)."
                    header={header}
                    submitUrl="/admin/mitra-dudi/header"
                    judulPlaceholder="Contoh: Mitra Industri & Dunia Kerja..."
                    subjudulPlaceholder="Masukkan deskripsi pengantar halaman mitra industri..."
                    showSubjudulInPreview={false}
                    fullWidthFooter
                />

                {/* CARD 2: Katalog Mitra Industri (DUDI) */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    <div className="px-5 pt-2.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 overflow-x-auto">
                            <span className="px-3 py-2 text-sm border-b-2 border-brand-500 font-bold text-brand-600 whitespace-nowrap">
                                Semua ({totalMitra})
                            </span>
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

                    {/* Toolbar Pencarian */}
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
                                placeholder="Cari nama mitra industri..."
                                aria-label="Cari nama mitra industri"
                                className="w-full h-10 pl-9 pr-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        {hasActiveFilters && (
                            <CmsButton
                                hierarchy="tertiary"
                                tone="brand"
                                size="md"
                                prefixIcon={<IconRefresh size={16} />}
                                onClick={() => setSearch('')}
                            >
                                Reset
                            </CmsButton>
                        )}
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
                                title={hasActiveFilters ? 'Mitra Tidak Ditemukan' : 'Belum Ada Mitra Industri'}
                                description={
                                    hasActiveFilters
                                        ? 'Tidak ada mitra industri (DUDI) yang sesuai dengan kata kunci pencarian.'
                                        : 'Mulai tambahkan perusahaan dan mitra industri (DUDI) yang bekerja sama dengan sekolah.'
                                }
                                actionText={hasActiveFilters ? 'Reset Pencarian' : 'Tambah Mitra Pertama'}
                                actionIcon={hasActiveFilters ? <IconRefresh size={15} /> : <IconPlus size={15} />}
                                actionVariant="outline"
                                onAction={hasActiveFilters ? () => setSearch('') : openCreateDrawer}
                            />
                        ) : viewMode === 'table' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-surface-secondary text-content-primary font-semibold uppercase tracking-wider border-b border-stroke-card">
                                        <tr>
                                            <th className="px-4 py-3">Mitra Industri (DUDI)</th>
                                            <th className="px-4 py-3 w-28 text-center">Urutan</th>
                                            <th className="px-4 py-3 w-36 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stroke-card">
                                        {items.map((item) => (
                                            <tr key={item.id} className="hover:bg-brand-50/60 transition-colors">
                                                <td className="px-4 py-3 align-middle">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewMitra(item)}
                                                        title="Klik untuk pratinjau mitra"
                                                        className="flex items-center gap-3 max-w-lg text-left group focus:outline-none"
                                                    >
                                                        <MitraLogoThumbnail
                                                            src={item.logo_mitra_industri}
                                                            alt={item.nama_mitra_industri}
                                                            className="w-14 h-10 rounded-md"
                                                        />
                                                        <span className="text-sm font-semibold text-content-primary group-hover:text-brand-600 group-hover:underline line-clamp-2">
                                                            {item.nama_mitra_industri}
                                                        </span>
                                                    </button>
                                                </td>
                                                <td className="px-4 py-3 align-middle text-center">
                                                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-semibold">
                                                        #{item.urutan_tampil ?? 0}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 align-middle text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="brand"
                                                            size="icon-sm"
                                                            title="Pratinjau"
                                                            aria-label={`Pratinjau ${item.nama_mitra_industri}`}
                                                            onClick={() => setPreviewMitra(item)}
                                                            prefixIcon={<IconEye size={15} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="warning"
                                                            size="icon-sm"
                                                            title="Edit"
                                                            aria-label={`Edit ${item.nama_mitra_industri}`}
                                                            onClick={() => openEditDrawer(item)}
                                                            prefixIcon={<IconEdit size={15} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="danger"
                                                            size="icon-sm"
                                                            title="Hapus"
                                                            aria-label={`Hapus ${item.nama_mitra_industri}`}
                                                            onClick={() => setDeleteTarget(item)}
                                                            prefixIcon={<IconTrash size={15} />}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            /* MODE GALERI GRID */
                            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="rounded-xl border border-stroke-card bg-surface-primary overflow-hidden flex flex-col justify-between shadow-xs hover:border-brand-300 transition-colors"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setPreviewMitra(item)}
                                            className="relative aspect-video bg-white border-b border-stroke-card overflow-hidden flex items-center justify-center p-4 group focus:outline-none"
                                        >
                                            {item.logo_mitra_industri ? (
                                                <img
                                                    src={item.logo_mitra_industri}
                                                    alt={item.nama_mitra_industri}
                                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <IconBuildingFactory2 size={32} className="text-content-disabled" />
                                            )}
                                            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md border border-brand-500/20 bg-brand-500/10 text-brand-600 text-xs font-semibold">
                                                #{item.urutan_tampil ?? 0}
                                            </span>
                                        </button>

                                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewMitra(item)}
                                                className="text-left focus:outline-none group"
                                            >
                                                <h3 className="text-sm font-bold text-content-primary line-clamp-2 group-hover:text-brand-600 group-hover:underline">
                                                    {item.nama_mitra_industri}
                                                </h3>
                                            </button>

                                            <div className="pt-2 border-t border-stroke-card flex items-center justify-end gap-1">
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="brand"
                                                    size="icon-sm"
                                                    title="Pratinjau"
                                                    aria-label={`Pratinjau ${item.nama_mitra_industri}`}
                                                    onClick={() => setPreviewMitra(item)}
                                                    prefixIcon={<IconEye size={15} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="warning"
                                                    size="icon-sm"
                                                    title="Edit"
                                                    aria-label={`Edit ${item.nama_mitra_industri}`}
                                                    onClick={() => openEditDrawer(item)}
                                                    prefixIcon={<IconEdit size={15} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="danger"
                                                    size="icon-sm"
                                                    title="Hapus"
                                                    aria-label={`Hapus ${item.nama_mitra_industri}`}
                                                    onClick={() => setDeleteTarget(item)}
                                                    prefixIcon={<IconTrash size={15} />}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pagination Footer (Tailwind) */}
                    {(mitras?.total || 0) > 0 && (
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

            {/* SLIDE-OVER DRAWER TAMBAH / EDIT MITRA DUDI */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px]"
                            onClick={() => !mitraForm.processing && closeDrawer()}
                        />

                        <aside
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="drawer-mitra-title"
                            className="relative z-[70] w-full max-w-lg bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col"
                        >
                            <div className="px-5 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <div>
                                    <h3 id="drawer-mitra-title" className="text-base sm:text-lg font-bold text-content-primary">
                                        {editingMitra ? 'Edit Mitra Industri (DUDI)' : 'Tambah Mitra Industri (DUDI)'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Lengkapi nama perusahaan/mitra industri, urutan tampil, dan logo perusahaan.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    aria-label="Tutup panel"
                                    disabled={mitraForm.processing}
                                    onClick={closeDrawer}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <form onSubmit={handleSubmitDrawer} className="flex-1 flex flex-col overflow-hidden" noValidate>
                                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="nama_mitra_industri" className="block text-sm font-medium text-content-primary">
                                                Nama Mitra Industri <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {mitraForm.data.nama_mitra_industri.length}/200
                                            </span>
                                        </div>
                                        <input
                                            id="nama_mitra_industri"
                                            type="text"
                                            maxLength={200}
                                            value={mitraForm.data.nama_mitra_industri}
                                            onChange={(e) => mitraForm.setData('nama_mitra_industri', e.target.value)}
                                            placeholder="Contoh: PT Astra Honda Motor"
                                            className={inputClass(Boolean(mitraForm.errors.nama_mitra_industri))}
                                        />
                                        {mitraForm.errors.nama_mitra_industri && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {mitraForm.errors.nama_mitra_industri}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="urutan_tampil" className="block text-sm font-medium text-content-primary mb-1.5">
                                            Urutan Tampil
                                        </label>
                                        <input
                                            id="urutan_tampil"
                                            type="number"
                                            min={0}
                                            max={9999}
                                            value={mitraForm.data.urutan_tampil}
                                            onChange={(e) => mitraForm.setData('urutan_tampil', e.target.value)}
                                            className={inputClass(Boolean(mitraForm.errors.urutan_tampil))}
                                        />
                                        <p className="mt-1 text-xs text-content-tertiary">
                                            Angka lebih kecil akan ditampilkan lebih dahulu di portal publik.
                                        </p>
                                        {mitraForm.errors.urutan_tampil && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {mitraForm.errors.urutan_tampil}
                                            </p>
                                        )}
                                    </div>

                                    <ImageDropzoneField
                                        id="logo_mitra_industri"
                                        label="Logo Mitra Industri"
                                        required={!editingMitra}
                                        helperText="Format JPG, PNG, WebP · Maks. 3 MB (disarankan latar belakang transparan/putih)"
                                        aspectClass="aspect-video"
                                        previewMaxWidthClass="max-w-[260px]"
                                        previewUrl={logoPreviewUrl}
                                        selectedFile={mitraForm.data.logo_mitra_industri}
                                        serverError={mitraForm.errors.logo_mitra_industri}
                                        onFileSelect={(file) => mitraForm.setData('logo_mitra_industri', file)}
                                        onClearFile={() => mitraForm.setData('logo_mitra_industri', null)}
                                    />
                                </div>

                                <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                    <CmsButton
                                        type="button"
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={mitraForm.processing}
                                        onClick={closeDrawer}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={mitraForm.processing}
                                    >
                                        {mitraForm.processing
                                            ? 'Menyimpan...'
                                            : editingMitra
                                                ? 'Simpan Perubahan'
                                                : 'Simpan Mitra'}
                                    </CmsButton>
                                </div>
                            </form>
                        </aside>
                    </div>,
                    document.body
                )}

            {/* MODAL PRATINJAU MITRA DUDI */}
            {previewMitra &&
                createPortal(
                    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
                        <div
                            className="fixed inset-0 bg-brand-900/40 backdrop-blur-[1px]"
                            onClick={() => setPreviewMitra(null)}
                        />

                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="modal-preview-mitra-title"
                            className="relative z-[80] w-full max-w-md bg-surface-primary rounded-xl border border-stroke-card shadow-2xl overflow-hidden"
                        >
                            <div className="px-5 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-semibold">
                                    Urutan #{previewMitra.urutan_tampil ?? 0}
                                </span>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    aria-label="Tutup pratinjau"
                                    onClick={() => setPreviewMitra(null)}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <div className="p-6 text-center space-y-4">
                                <div className="mx-auto w-full max-w-[260px] aspect-video rounded-xl border border-stroke-card bg-white p-4 flex items-center justify-center">
                                    {previewMitra.logo_mitra_industri ? (
                                        <img
                                            src={previewMitra.logo_mitra_industri}
                                            alt={previewMitra.nama_mitra_industri}
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <IconBuildingFactory2 size={36} className="text-content-disabled" />
                                    )}
                                </div>

                                <h3 id="modal-preview-mitra-title" className="text-lg font-bold text-content-primary">
                                    {previewMitra.nama_mitra_industri}
                                </h3>
                            </div>

                            <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2">
                                <CmsButton
                                    type="button"
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={() => setPreviewMitra(null)}
                                >
                                    Tutup
                                </CmsButton>
                                <CmsButton
                                    type="button"
                                    hierarchy="primary"
                                    size="md"
                                    prefixIcon={<IconEdit size={15} />}
                                    onClick={() => {
                                        const target = previewMitra;
                                        setPreviewMitra(null);
                                        openEditDrawer(target);
                                    }}
                                >
                                    Edit Mitra
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* MODAL KONFIRMASI HAPUS MITRA DUDI */}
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
                            aria-labelledby="modal-hapus-mitra-title"
                            className="relative z-[80] w-full max-w-md bg-surface-primary rounded-xl border border-stroke-card shadow-2xl overflow-hidden"
                        >
                            <div className="p-5 space-y-3">
                                <div className="w-10 h-10 rounded-lg bg-negative-100 text-content-negative flex items-center justify-center">
                                    <IconTrash size={20} />
                                </div>
                                <h3 id="modal-hapus-mitra-title" className="text-base font-bold text-content-primary">
                                    Hapus Mitra Industri?
                                </h3>
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Mitra{' '}
                                    <span className="font-semibold text-content-primary">
                                        {deleteTarget.nama_mitra_industri}
                                    </span>{' '}
                                    beserta logonya akan dihapus permanen dari direktori mitra industri (DUDI).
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
