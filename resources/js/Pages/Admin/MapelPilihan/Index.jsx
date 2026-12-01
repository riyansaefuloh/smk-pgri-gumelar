import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconBook2,
    IconBriefcase,
    IconEdit,
    IconEye,
    IconListCheck,
    IconPhoto,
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

function MapelThumbnail({ src, alt, className = 'w-14 h-10 rounded-md' }) {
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
 * Halaman CMS Mata Pelajaran Pilihan
 * Mengikuti standar desain & komponen IDDS 4 sub-menu Academic Hub sebelumnya.
 */
export default function MapelPilihanIndex({ title, mapels, header, filters = {} }) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? 'semua');
    const [perPage, setPerPage] = useState(Number(filters.per_page || mapels?.per_page || 10));
    const [tableLoading, setTableLoading] = useState(false);

    const isFirstRender = useRef(true);
    const perPageRef = useRef(perPage);
    perPageRef.current = perPage;

    // Modal & Drawer State
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [previewTarget, setPreviewTarget] = useState(null);

    const form = useForm({
        _method: 'post',
        nama_mapel: '',
        deskripsi: '',
        materi: '',
        prospek_karir: '',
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

    const rows = mapels?.data || [];
    const hasActiveFilters = Boolean(search || statusFilter !== 'semua');

    const applyFilters = (overrides = {}) => {
        setTableLoading(true);
        const nextPerPage = overrides.per_page ?? perPageRef.current;
        const nextFilters = {
            search: (overrides.search !== undefined ? overrides.search : search).trim() || undefined,
            status: (overrides.status !== undefined ? overrides.status : statusFilter) !== 'semua'
                ? (overrides.status !== undefined ? overrides.status : statusFilter)
                : undefined,
            per_page: nextPerPage !== 10 ? nextPerPage : undefined,
            page: overrides.page !== undefined ? overrides.page : 1,
        };

        router.get('/admin/mapel-pilihan', nextFilters, {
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

    const resetFilters = () => {
        setSearch('');
        setStatusFilter('semua');
        applyFilters({ search: '', status: 'semua', page: 1 });
    };

    const openCreateDrawer = () => {
        setEditingItem(null);
        form.reset();
        form.clearErrors();
        form.setData({
            _method: 'post',
            nama_mapel: '',
            deskripsi: '',
            materi: '',
            prospek_karir: '',
            foto_sampul: null,
            urutan: (mapels?.total || 0) + 1,
            is_aktif: true,
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingItem(item);
        form.clearErrors();
        form.setData({
            _method: 'put',
            nama_mapel: item.nama_mapel || '',
            deskripsi: item.deskripsi || '',
            materi: item.materi || '',
            prospek_karir: item.prospek_karir || '',
            foto_sampul: null,
            urutan: item.urutan ?? 1,
            is_aktif: Boolean(item.is_aktif),
        });
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setEditingItem(null);
        form.reset();
        form.clearErrors();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = editingItem
            ? `/admin/mapel-pilihan/${editingItem.id}`
            : '/admin/mapel-pilihan';

        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeDrawer(),
        });
    };

    const handleToggle = (item) => {
        router.patch(`/admin/mapel-pilihan/${item.id}/toggle`, {}, {
            preserveScroll: true,
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        router.delete(`/admin/mapel-pilihan/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title={title || 'Mata Pelajaran Pilihan'}
            subtitle="Kelola pilihan paket kompetensi Fase F (Kelas XI & XII) untuk siswa Teknik Sepeda Motor."
            headerActions={
                <CmsButton
                    hierarchy="primary"
                    size="md"
                    prefixIcon={<IconPlus size={16} />}
                    onClick={openCreateDrawer}
                >
                    Tambah Mapel Pilihan
                </CmsButton>
            }
        >
            <div className="space-y-5 text-content-primary">
                {/* CARD 1: Header Halaman Publik */}
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Mata Pelajaran Pilihan)"
                    description="Judul utama dan teks pengantar di atas kartu mata pelajaran pilihan portal publik."
                    header={header}
                    submitUrl="/admin/mapel-pilihan/header"
                    judulPlaceholder="Masukkan judul header mata pelajaran pilihan..."
                />

                {/* CARD 2: Katalog Data Mata Pelajaran Pilihan */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    {/* Header Card & Counter */}
                    <div className="px-5 py-4 border-b border-stroke-card flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-bold text-content-primary">
                                Daftar Mata Pelajaran Pilihan
                            </h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Menampilkan {mapels?.from ?? 0}-{mapels?.to ?? 0} dari {mapels?.total ?? 0} paket mata pelajaran
                            </p>
                        </div>
                    </div>

                    {/* Toolbar Pencarian & Filter */}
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
                                placeholder="Cari mata pelajaran, materi, atau prospek karier..."
                                className="w-full h-10 pl-9 pr-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter status tayang"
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
                                title={hasActiveFilters ? 'Mata Pelajaran Tidak Ditemukan' : 'Belum Ada Mata Pelajaran Pilihan'}
                                description={
                                    hasActiveFilters
                                        ? 'Tidak ada paket mata pelajaran yang sesuai dengan kata kunci pencarian atau status yang dipilih.'
                                        : 'Mulai tambahkan paket mata pelajaran pilihan Fase F (seperti AKL atau Komputer/Coding dasar).'
                                }
                                actionText={hasActiveFilters ? 'Reset Pencarian' : 'Tambah Mapel Pertama'}
                                actionIcon={hasActiveFilters ? <IconRefresh size={15} /> : <IconPlus size={15} />}
                                actionVariant="outline"
                                onAction={hasActiveFilters ? resetFilters : openCreateDrawer}
                                className="py-10 sm:py-12 px-4"
                            />
                        ) : (
                            <table className="w-full text-left text-sm text-content-secondary">
                                <thead className="bg-surface-secondary text-content-secondary text-xs font-semibold uppercase tracking-wider border-b border-stroke-card">
                                    <tr>
                                        <th className="py-3 px-5">Mata Pelajaran & Ringkasan</th>
                                        <th className="py-3 px-4">Materi Pembelajaran</th>
                                        <th className="py-3 px-4">Prospek Karier</th>
                                        <th className="py-3 px-4 text-center">Urutan</th>
                                        <th className="py-3 px-4 text-center">Status</th>
                                        <th className="py-3 px-5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {rows.map((item) => (
                                        <tr key={item.id} className="hover:bg-surface-secondary/60 transition">
                                            {/* Nama & Ringkasan */}
                                            <td className="py-3.5 px-5 align-top min-w-[260px]">
                                                <div className="flex items-start gap-3">
                                                    <MapelThumbnail
                                                        src={item.foto_sampul}
                                                        alt={item.nama_mapel}
                                                        className="w-14 h-10 rounded-md mt-0.5"
                                                    />
                                                    <div className="min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewTarget(item)}
                                                            className="text-left text-sm font-semibold text-content-primary hover:text-brand-600 hover:underline focus:outline-none block truncate"
                                                        >
                                                            {item.nama_mapel}
                                                        </button>
                                                        <p className="text-xs text-content-secondary mt-1 line-clamp-2 leading-relaxed">
                                                            {item.deskripsi}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Materi Pembelajaran */}
                                            <td className="py-3.5 px-4 align-top min-w-[200px]">
                                                {item.materi ? (
                                                    <ul className="space-y-1 text-xs text-content-secondary">
                                                        {item.materi
                                                            .split('\n')
                                                            .filter(Boolean)
                                                            .slice(0, 3)
                                                            .map((m, idx) => (
                                                                <li key={idx} className="flex items-start gap-1.5 truncate">
                                                                    <span className="text-brand-600 font-bold">•</span>
                                                                    <span className="truncate">{m}</span>
                                                                </li>
                                                            ))}
                                                        {item.materi.split('\n').filter(Boolean).length > 3 && (
                                                            <li className="text-[11px] text-brand-600 font-medium">
                                                                +{item.materi.split('\n').filter(Boolean).length - 3} materi lainnya...
                                                            </li>
                                                        )}
                                                    </ul>
                                                ) : (
                                                    <span className="text-xs text-content-disabled">-</span>
                                                )}
                                            </td>

                                            {/* Prospek Karier */}
                                            <td className="py-3.5 px-4 align-top min-w-[160px]">
                                                <div className="text-xs text-content-secondary line-clamp-2 leading-relaxed">
                                                    {item.prospek_karir || '-'}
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
                                                        aria-label={`Lihat detail ${item.nama_mapel}`}
                                                        onClick={() => setPreviewTarget(item)}
                                                        prefixIcon={<IconEye size={16} />}
                                                    />
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="warning"
                                                        size="icon-sm"
                                                        title="Edit mapel"
                                                        aria-label={`Edit ${item.nama_mapel}`}
                                                        onClick={() => openEditDrawer(item)}
                                                        prefixIcon={<IconEdit size={16} />}
                                                    />
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        title="Hapus mapel"
                                                        aria-label={`Hapus ${item.nama_mapel}`}
                                                        onClick={() => setDeleteTarget(item)}
                                                        prefixIcon={<IconTrash size={16} />}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Footer Pagination */}
                    {(mapels?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 bg-surface-primary border-t border-stroke-card">
                            <TailwindPagination
                                theme="hifi"
                                currentPage={mapels?.current_page || 1}
                                totalPages={mapels?.last_page || 1}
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

            {/* Slide-Over Drawer Tambah / Edit Mapel Pilihan */}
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
                            aria-labelledby="mapel-drawer-title"
                            className="relative z-10 w-full max-w-lg bg-surface-primary h-full border-l border-stroke-card flex flex-col shadow-2xl"
                        >
                            {/* Drawer Header */}
                            <div className="px-6 py-4 border-b border-stroke-card flex items-start justify-between gap-3 shrink-0">
                                <div>
                                    <h3
                                        id="mapel-drawer-title"
                                        className="text-base sm:text-lg font-bold text-content-primary"
                                    >
                                        {editingItem ? 'Edit Mata Pelajaran Pilihan' : 'Tambah Mata Pelajaran Pilihan'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        {editingItem
                                            ? 'Perbarui rincian paket kompetensi dan materi pembelajaran.'
                                            : 'Isi data paket kompetensi yang akan ditampilkan pada kartu portal publik.'}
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
                                    {/* Nama Mapel */}
                                    <div>
                                        <label
                                            htmlFor="mapel-nama"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Nama Mata Pelajaran <span className="text-content-negative">*</span>
                                        </label>
                                        <input
                                            id="mapel-nama"
                                            type="text"
                                            value={form.data.nama_mapel}
                                            onChange={(e) => form.setData('nama_mapel', e.target.value)}
                                            placeholder="Contoh: Akuntansi Keuangan Lembaga (AKL)"
                                            className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.nama_mapel
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.nama_mapel && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.nama_mapel}
                                            </p>
                                        )}
                                    </div>

                                    {/* Deskripsi Ringkas */}
                                    <div>
                                        <label
                                            htmlFor="mapel-deskripsi"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Deskripsi Ringkas <span className="text-content-negative">*</span>
                                        </label>
                                        <textarea
                                            id="mapel-deskripsi"
                                            rows={3}
                                            value={form.data.deskripsi}
                                            onChange={(e) => form.setData('deskripsi', e.target.value)}
                                            placeholder="Jelaskan tujuan dan pengantar mata pelajaran ini..."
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

                                    {/* Materi Pembelajaran */}
                                    <div>
                                        <label
                                            htmlFor="mapel-materi"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Materi / Poin Kompetensi
                                        </label>
                                        <textarea
                                            id="mapel-materi"
                                            rows={4}
                                            value={form.data.materi}
                                            onChange={(e) => form.setData('materi', e.target.value)}
                                            placeholder="Tuliskan materi yang dipelajari. Pisahkan tiap poin dengan baris baru (Enter).&#10;Contoh:&#10;Pembukuan Kas Harian Bengkel&#10;Manajemen Stok Suku Cadang&#10;Administrasi Nota & Faktur"
                                            className="w-full px-3 py-2 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 font-sans"
                                        />
                                        <p className="text-xs text-content-tertiary mt-1">
                                            Tips: Satu baris mewakili satu poin materi yang akan tampil rapi di portal publik.
                                        </p>
                                    </div>

                                    {/* Prospek Karier */}
                                    <div>
                                        <label
                                            htmlFor="mapel-prospek"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Prospek Karier & Peluang Kerja
                                        </label>
                                        <textarea
                                            id="mapel-prospek"
                                            rows={2}
                                            value={form.data.prospek_karir}
                                            onChange={(e) => form.setData('prospek_karir', e.target.value)}
                                            placeholder="Contoh: Wirausaha Bengkel Mandiri, Kasir Bengkel AHASS, Admin Sparepart"
                                            className="w-full px-3 py-2 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                        />
                                    </div>

                                    {/* Urutan & Checkbox Aktif */}
                                    <div className="grid grid-cols-2 gap-4 pt-1">
                                        <div>
                                            <label
                                                htmlFor="mapel-urutan"
                                                className="block text-sm font-medium text-content-primary mb-1"
                                            >
                                                Nomor Urutan
                                            </label>
                                            <input
                                                id="mapel-urutan"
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

                                    {/* Foto Sampul Mapel Pilihan (Standar ImageDropzoneField) */}
                                    <div>
                                        <ImageDropzoneField
                                            id="foto_sampul_mapel"
                                            label="Foto Sampul Mapel Pilihan (16:9)"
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
                                    >
                                        {editingItem ? 'Perbarui Mapel' : 'Simpan Mapel'}
                                    </CmsButton>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Modal Pratinjau / Detail Mapel */}
            {previewTarget &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                        onClick={() => setPreviewTarget(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="preview-mapel-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-lg bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
                        >
                            <div className="px-6 py-4 border-b border-stroke-card flex items-center justify-between gap-3">
                                <h3
                                    id="preview-mapel-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Detail Mata Pelajaran Pilihan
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
                                    <MapelThumbnail
                                        src={previewTarget.foto_sampul}
                                        alt={previewTarget.nama_mapel}
                                        className="aspect-video w-full rounded-lg"
                                    />
                                )}

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Nama Mata Pelajaran
                                    </span>
                                    <p className="text-base font-bold text-content-primary mt-0.5">
                                        {previewTarget.nama_mapel}
                                    </p>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Deskripsi Ringkas
                                    </span>
                                    <p className="text-content-secondary mt-1 leading-relaxed whitespace-pre-line">
                                        {previewTarget.deskripsi}
                                    </p>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Materi / Poin Kompetensi
                                    </span>
                                    {previewTarget.materi ? (
                                        <ul className="mt-1.5 space-y-1.5 text-content-secondary">
                                            {previewTarget.materi.split('\n').filter(Boolean).map((m, idx) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <span className="text-brand-600 font-bold">•</span>
                                                    <span>{m}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-content-disabled italic mt-1">Belum ada materi tercatat.</p>
                                    )}
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-content-tertiary uppercase tracking-wider">
                                        Prospek Karier & Peluang Kerja
                                    </span>
                                    <p className="text-content-secondary mt-1 leading-relaxed">
                                        {previewTarget.prospek_karir || '-'}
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
                            aria-labelledby="mapel-delete-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-md bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl"
                        >
                            <div className="px-5 py-3.5 border-b border-stroke-card">
                                <h3
                                    id="mapel-delete-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Hapus Mata Pelajaran Pilihan?
                                </h3>
                            </div>
                            <div className="p-5 space-y-4">
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Apakah Anda yakin ingin menghapus{' '}
                                    <span className="font-semibold text-content-primary">
                                        "{deleteTarget.nama_mapel}"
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
        </AdminLayout>
    );
}
