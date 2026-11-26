import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, router } from '@inertiajs/react';
import {
    IconArticle,
    IconEdit,
    IconEye,
    IconLayoutGrid,
    IconList,
    IconPhoto,
    IconPlus,
    IconRefresh,
    IconSearch,
    IconTags,
    IconTrash,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import CategoryManagerDrawer from '@/Components/Admin/CategoryManagerDrawer';

function formatTanggal(raw) {
    if (!raw) {
        return '-';
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
        return String(raw).slice(0, 10);
    }
    return parsed.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function stripHtmlPreview(html) {
    return String(html || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function BeritaThumbnail({ src, alt, className = 'w-14 h-10 rounded' }) {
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
 * Halaman Berita & Pengumuman — Versi Lo-Fi Monokrom
 */
export default function BeritaIndex({
    title,
    beritas,
    kategoris = [],
    header,
    filters = {},
    stats = {},
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [kategoriFilter, setKategoriFilter] = useState(filters.kategori ? String(filters.kategori) : '');
    const [statusFilter, setStatusFilter] = useState(
        filters.status !== undefined && filters.status !== null ? String(filters.status) : ''
    );
    const [perPage, setPerPage] = useState(Number(filters.per_page || beritas?.per_page || 10));
    const [viewMode, setViewMode] = useState('table');
    const [tableLoading, setTableLoading] = useState(false);

    const isFirstRender = useRef(true);
    const perPageRef = useRef(perPage);
    perPageRef.current = perPage;

    const [kategoriDrawerOpen, setKategoriDrawerOpen] = useState(false);
    const [previewTarget, setPreviewTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const rows = beritas?.data || [];
    const totalCount = stats.total ?? beritas?.total ?? rows.length;
    const publishedCount = stats.published ?? 0;
    const draftCount = stats.draft ?? 0;
    const hasActiveFilters = Boolean(search || kategoriFilter || statusFilter !== '');

    const buildQueryParams = (overrides = {}) => {
        const nextPerPage = overrides.per_page ?? perPageRef.current;
        return {
            ...(search ? { search } : {}),
            ...(kategoriFilter ? { kategori: kategoriFilter } : {}),
            ...(statusFilter !== '' ? { status: statusFilter } : {}),
            ...(nextPerPage && nextPerPage !== 10 ? { per_page: nextPerPage } : {}),
            ...(overrides.page && overrides.page > 1 ? { page: overrides.page } : {}),
        };
    };

    const navigateList = (overrides = {}, { replace = false } = {}) => {
        router.get('/admin/berita', buildQueryParams(overrides), {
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
    }, [search, kategoriFilter, statusFilter]);

    useEffect(() => {
        const hasOverlay = Boolean(previewTarget) || Boolean(deleteTarget);
        if (!hasOverlay) {
            return undefined;
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [previewTarget, deleteTarget]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (previewTarget) {
                setPreviewTarget(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [deleteTarget, deleting, previewTarget]);

    const handleToggleStatus = (item) => {
        router.patch(`/admin/berita/${item.id}/toggle`, {}, { preserveScroll: true });
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/berita/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const resetFilters = () => {
        setSearch('');
        setKategoriFilter('');
        setStatusFilter('');
    };

    const statusTabs = [
        { key: '', label: `Semua (${totalCount})` },
        { key: '1', label: `Tayang Publik (${publishedCount})` },
        { key: '0', label: `Draft Internal (${draftCount})` },
    ];

    return (
        <AdminLayout
            title={title || 'Berita & Pengumuman'}
            subtitle="Kelola artikel warta sekolah, pengumuman resmi, dan kategori berita."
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
                    <Link href="/admin/berita/create">
                        <CmsButton hierarchy="primary" size="md" prefixIcon={<IconPlus size={16} />}>
                            Tulis Berita
                        </CmsButton>
                    </Link>
                </div>
            }
        >
            <div className="space-y-5 text-content-primary">
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Berita & Pengumuman)"
                    description="Judul utama dan teks pengantar di atas daftar berita portal publik."
                    header={header}
                    submitUrl="/admin/berita/header"
                    judulPlaceholder="Masukkan judul header halaman berita..."
                />

                {/* CARD 2: Katalog Berita */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    <div className="px-5 pt-2.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 overflow-x-auto">
                            {statusTabs.map((tab) => {
                                const active = statusFilter === tab.key;
                                return (
                                    <button
                                        key={tab.key || 'all'}
                                        type="button"
                                        onClick={() => setStatusFilter(tab.key)}
                                        className={`px-3 py-2 text-sm border-b-2 transition whitespace-nowrap ${
                                            active
                                                ? 'border-brand-500 font-bold text-brand-600'
                                                : 'border-transparent font-medium text-content-secondary hover:text-content-primary'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pb-2 flex items-center gap-2">
                            <div className="inline-flex rounded-lg border border-stroke-card p-0.5 bg-surface-secondary">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('table')}
                                    className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md transition ${
                                        viewMode === 'table'
                                            ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                            : 'text-content-secondary hover:text-content-primary font-medium'
                                    }`}
                                >
                                    <IconList size={14} className={viewMode === 'table' ? 'text-brand-500' : ''} />
                                    <span>Tabel</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md transition ${
                                        viewMode === 'grid'
                                            ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                            : 'text-content-secondary hover:text-content-primary font-medium'
                                    }`}
                                >
                                    <IconLayoutGrid size={14} className={viewMode === 'grid' ? 'text-brand-500' : ''} />
                                    <span>Galeri Grid</span>
                                </button>
                            </div>
                        </div>
                    </div>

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
                                placeholder="Cari judul atau isi berita..."
                                aria-label="Cari judul atau isi berita"
                                className="w-full h-10 pl-9 pr-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                            <select
                                value={kategoriFilter}
                                onChange={(e) => setKategoriFilter(e.target.value)}
                                aria-label="Filter kategori berita"
                                className="flex-1 sm:w-52 h-10 px-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            >
                                <option value="">Semua Kategori</option>
                                {kategoris.map((kat) => (
                                    <option key={kat.id} value={String(kat.id)}>
                                        {kat.nama_kategori} ({kat.beritas_count})
                                    </option>
                                ))}
                            </select>

                            {hasActiveFilters && (
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="md"
                                    prefixIcon={<IconRefresh size={16} />}
                                    onClick={resetFilters}
                                >
                                    Reset
                                </CmsButton>
                            )}
                        </div>
                    </div>

                    <div className="relative">
                        {tableLoading && (
                            <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface-primary/75">
                                <span className="text-xs font-medium text-content-secondary">Memuat data...</span>
                            </div>
                        )}

                        {rows.length === 0 ? (
                            <div className="py-12 text-center">
                                <div className="flex flex-col items-center space-y-2.5 max-w-md mx-auto px-4">
                                    <IconArticle size={32} className="mx-auto text-content-disabled mb-1" />
                                    <p className="text-base font-semibold text-content-primary">
                                        {hasActiveFilters ? 'Berita tidak ditemukan' : 'Belum ada berita'}
                                    </p>
                                    <p className="text-sm text-content-secondary leading-relaxed">
                                        {hasActiveFilters
                                            ? 'Tidak ada berita yang sesuai dengan kata kunci, tab status, atau kategori yang dipilih.'
                                            : 'Mulai tulis berita atau pengumuman sekolah agar tampil di portal publik.'}
                                    </p>
                                    <div className="pt-1">
                                        {hasActiveFilters ? (
                                            <CmsButton hierarchy="secondary" size="sm" prefixIcon={<IconRefresh size={14} />} onClick={resetFilters}>
                                                Reset Filter
                                            </CmsButton>
                                        ) : (
                                            <Link href="/admin/berita/create">
                                                <CmsButton hierarchy="secondary" size="sm" prefixIcon={<IconPlus size={14} />}>
                                                    Tulis Berita Pertama
                                                </CmsButton>
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : viewMode === 'table' ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-surface-secondary text-content-primary font-semibold uppercase tracking-wider border-b border-stroke-card">
                                        <tr>
                                            <th className="px-4 py-3">Berita</th>
                                            <th className="px-4 py-3 w-44">Kategori</th>
                                            <th className="px-4 py-3 w-36">Tanggal</th>
                                            <th className="px-4 py-3 w-36">Publikasi</th>
                                            <th className="px-4 py-3 w-32 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stroke-card">
                                        {rows.map((row) => {
                                            const isPublished = Boolean(row.status_publikasi);
                                            const isFiltered = kategoriFilter === String(row.kategori_berita_id);
                                            return (
                                                <tr key={row.id} className="hover:bg-surface-secondary/60 transition-colors">
                                                    <td className="px-4 py-3 align-middle">
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewTarget(row)}
                                                            className="flex items-center gap-3 max-w-md text-left group focus:outline-none"
                                                        >
                                                            <BeritaThumbnail src={row.gambar_sampul_berita} alt={row.judul_berita} />
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-bold text-content-primary truncate group-hover:text-brand-600">
                                                                    {row.judul_berita}
                                                                </p>
                                                                <p className="text-xs text-content-secondary line-clamp-1 mt-0.5">
                                                                    {stripHtmlPreview(row.isi_konten_berita)}
                                                                </p>
                                                            </div>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3 align-middle">
                                                        {row.kategori_berita ? (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setKategoriFilter((prev) =>
                                                                        prev === String(row.kategori_berita_id) ? '' : String(row.kategori_berita_id)
                                                                    )
                                                                }
                                                                className={`inline-block text-xs px-2.5 py-0.5 rounded-full border transition ${
                                                                    isFiltered
                                                                        ? 'border-brand-500 bg-brand-500 text-white font-semibold shadow-xs'
                                                                        : 'border-brand-200 bg-brand-50 text-brand-600 hover:bg-brand-100 font-medium'
                                                                }`}
                                                            >
                                                                {row.kategori_berita.nama_kategori}
                                                            </button>
                                                        ) : (
                                                            <span className="text-content-disabled">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-content-secondary align-middle">
                                                        {formatTanggal(row.tanggal_publikasi)}
                                                    </td>
                                                    <td className="px-4 py-3 align-middle">
                                                        <div className="inline-flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                role="switch"
                                                                aria-checked={isPublished}
                                                                onClick={() => handleToggleStatus(row)}
                                                                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                                                                    isPublished ? 'bg-positive-500 border-positive-500' : 'bg-surface-secondary border-stroke-input'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                                                        isPublished ? 'translate-x-4' : 'translate-x-0.5'
                                                                    }`}
                                                                />
                                                            </button>
                                                            <span className={`text-xs font-medium ${isPublished ? 'text-content-positive' : 'text-content-tertiary'}`}>
                                                                {isPublished ? 'Tayang' : 'Draft'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right align-middle">
                                                        <div className="inline-flex items-center justify-end gap-1">
                                                            <CmsButton
                                                                hierarchy="tertiary"
                                                                tone="brand"
                                                                size="icon-sm"
                                                                onClick={() => setPreviewTarget(row)}
                                                                title="Pratinjau berita"
                                                                prefixIcon={<IconEye size={16} />}
                                                            />
                                                            <Link href={`/admin/berita/${row.id}/edit`}>
                                                                <CmsButton
                                                                    hierarchy="tertiary"
                                                                    tone="warning"
                                                                    size="icon-sm"
                                                                    title="Edit berita"
                                                                    prefixIcon={<IconEdit size={16} />}
                                                                />
                                                            </Link>
                                                            <CmsButton
                                                                hierarchy="tertiary"
                                                                tone="danger"
                                                                size="icon-sm"
                                                                onClick={() => setDeleteTarget(row)}
                                                                title="Hapus berita"
                                                                prefixIcon={<IconTrash size={16} />}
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
                            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {rows.map((row) => {
                                    const isPublished = Boolean(row.status_publikasi);
                                    return (
                                        <div key={row.id} className="rounded-xl border border-stroke-card bg-surface-primary shadow-xs hover:shadow-admin-card transition-shadow overflow-hidden flex flex-col">
                                            <button
                                                type="button"
                                                onClick={() => setPreviewTarget(row)}
                                                className="block w-full text-left focus:outline-none group"
                                            >
                                                <BeritaThumbnail
                                                    src={row.gambar_sampul_berita}
                                                    alt={row.judul_berita}
                                                    className="w-full h-40 rounded-none border-0 border-b border-stroke-card group-hover:opacity-90 transition-opacity"
                                                />
                                            </button>
                                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <span className="text-xs px-2.5 py-0.5 rounded-full border border-brand-200 bg-brand-50 text-brand-600 font-medium truncate">
                                                            {row.kategori_berita?.nama_kategori || '-'}
                                                        </span>
                                                        <span className="text-xs text-content-tertiary shrink-0">
                                                            {formatTanggal(row.tanggal_publikasi)}
                                                        </span>
                                                    </div>
                                                    <button type="button" onClick={() => setPreviewTarget(row)} className="text-left w-full focus:outline-none">
                                                        <h3 className="text-base font-bold text-content-primary line-clamp-2 hover:text-brand-600">
                                                            {row.judul_berita}
                                                        </h3>
                                                    </button>
                                                    <p className="text-xs text-content-secondary line-clamp-2 mt-1 leading-relaxed">
                                                        {stripHtmlPreview(row.isi_konten_berita)}
                                                    </p>
                                                </div>

                                                <div className="pt-3 border-t border-stroke-card flex items-center justify-between gap-2">
                                                    <div className="inline-flex items-center gap-2">
                                                        <button
                                                            type="button"
                                                            role="switch"
                                                            aria-checked={isPublished}
                                                            onClick={() => handleToggleStatus(row)}
                                                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                                                                isPublished ? 'bg-positive-500 border-positive-500' : 'bg-surface-secondary border-stroke-input'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                                                    isPublished ? 'translate-x-4' : 'translate-x-0.5'
                                                                }`}
                                                            />
                                                        </button>
                                                        <span className={`text-xs font-medium ${isPublished ? 'text-content-positive' : 'text-content-tertiary'}`}>
                                                            {isPublished ? 'Tayang' : 'Draft'}
                                                        </span>
                                                    </div>

                                                    <div className="inline-flex items-center gap-1">
                                                        <CmsButton hierarchy="tertiary" tone="brand" size="icon-sm" onClick={() => setPreviewTarget(row)} title="Pratinjau" prefixIcon={<IconEye size={16} />} />
                                                        <Link href={`/admin/berita/${row.id}/edit`}>
                                                            <CmsButton hierarchy="tertiary" tone="warning" size="icon-sm" title="Edit" prefixIcon={<IconEdit size={16} />} />
                                                        </Link>
                                                        <CmsButton hierarchy="tertiary" tone="danger" size="icon-sm" onClick={() => setDeleteTarget(row)} title="Hapus" prefixIcon={<IconTrash size={16} />} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {(beritas?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary">
                            <TailwindPagination
                                theme="hifi"
                                currentPage={beritas?.current_page || 1}
                                totalPages={beritas?.last_page || 1}
                                pageSize={perPage}
                                pageSizeOptions={[10, 20, 50, 100]}
                                onPageChange={(page) => navigateList({ page })}
                                onPageSizeChange={(newSize) => {
                                    setPerPage(newSize);
                                    perPageRef.current = newSize;
                                    navigateList({ per_page: newSize, page: 1 });
                                }}
                                disabled={tableLoading}
                            />
                        </div>
                    )}
                </section>
            </div>

            <CategoryManagerDrawer
                theme="hifi"
                open={kategoriDrawerOpen}
                onClose={() => setKategoriDrawerOpen(false)}
                title="Kelola Kategori Berita"
                subtitle="Tambah, ubah nama, atau cek jumlah berita pada tiap kategori."
                itemLabel="berita"
                countKey="beritas_count"
                kategoris={kategoris}
                baseUrl="/admin/berita/kategori"
                onSelectFilter={(katId) => setKategoriFilter(katId)}
            />

            {/* Modal Pratinjau Berita */}
            {previewTarget && createPortal(
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                    onClick={() => setPreviewTarget(null)}
                >
                    <div
                        className="w-full max-w-2xl bg-surface-primary border border-stroke-card rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="px-5 py-3.5 border-b border-stroke-card flex items-center justify-between shrink-0">
                            <h3 className="text-base sm:text-lg font-bold text-content-primary">Pratinjau Artikel Berita</h3>
                            <CmsButton hierarchy="tertiary" size="icon-sm" onClick={() => setPreviewTarget(null)} prefixIcon={<IconX size={16} />} />
                        </div>
                        <div className="p-5 space-y-4 overflow-y-auto text-content-primary">
                            <BeritaThumbnail src={previewTarget.gambar_sampul_berita} alt={previewTarget.judul_berita} className="w-full aspect-video rounded-lg shadow-xs" />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs px-2.5 py-0.5 rounded-full border border-brand-200 bg-brand-50 text-brand-600 font-medium">
                                    {previewTarget.kategori_berita?.nama_kategori || '-'}
                                </span>
                                <span className="text-xs text-content-tertiary">
                                    {formatTanggal(previewTarget.tanggal_publikasi)} • {previewTarget.status_publikasi ? 'Tayang Publik' : 'Draft Internal'}
                                </span>
                            </div>
                            <h4 className="text-lg font-bold text-content-primary">{previewTarget.judul_berita}</h4>
                            <div
                                className="cms-rich-text text-sm text-content-secondary leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: previewTarget.isi_konten_berita || '' }}
                            />
                        </div>
                        <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-secondary flex items-center justify-end gap-2 shrink-0">
                            <CmsButton hierarchy="secondary" size="sm" onClick={() => setPreviewTarget(null)}>
                                Tutup
                            </CmsButton>
                            <Link href={`/admin/berita/${previewTarget.id}/edit`}>
                                <CmsButton hierarchy="primary" size="sm" prefixIcon={<IconEdit size={14} />}>
                                    Edit Berita
                                </CmsButton>
                            </Link>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Modal Konfirmasi Hapus Berita */}
            {deleteTarget && createPortal(
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                    onClick={() => !deleting && setDeleteTarget(null)}
                >
                    <div
                        className="w-full max-w-sm bg-surface-primary border border-stroke-card rounded-xl shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="px-5 py-3.5 border-b border-stroke-card">
                            <h3 className="text-base font-bold text-content-primary">Hapus Berita?</h3>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-sm text-content-secondary leading-relaxed">
                                Berita <span className="font-semibold text-content-primary">"{deleteTarget.judul_berita}"</span> beserta gambar sampulnya akan dihapus permanen.
                            </p>
                            <div className="pt-3 border-t border-stroke-card flex items-center justify-end gap-2">
                                <CmsButton hierarchy="secondary" size="sm" disabled={deleting} onClick={() => setDeleteTarget(null)}>
                                    Batal
                                </CmsButton>
                                <CmsButton hierarchy="primary" tone="danger" size="sm" loading={deleting} onClick={confirmDelete}>
                                    {deleting ? 'Menghapus...' : 'Hapus Berita'}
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
