import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconDownload,
    IconEdit,
    IconExternalLink,
    IconFileTypePdf,
    IconPlus,
    IconRefresh,
    IconSearch,
    IconTrash,
    IconUpload,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import TailwindPagination from '@/Components/Admin/TailwindPagination';

const MAX_PDF_BYTES = 10 * 1024 * 1024;

function isSafePublicUrl(url) {
    return typeof url === 'string' && /^(\/(?!\/)|https?:\/\/)/i.test(url.trim());
}

function extractFileName(path) {
    if (!path) {
        return 'dokumen.pdf';
    }
    const clean = String(path).split('?')[0];
    const parts = clean.split('/');
    return parts[parts.length - 1] || 'dokumen.pdf';
}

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

function formatFileSize(bytes) {
    if (!bytes || bytes <= 0) {
        return '0 KB';
    }
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Halaman Pusat Unduhan — Versi Lo-Fi Monokrom
 */
export default function UnduhanIndex({ title, unduhans, header, filters = {} }) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [perPage, setPerPage] = useState(
        Number(filters.per_page || unduhans?.per_page || 10)
    );
    const [tableLoading, setTableLoading] = useState(false);

    const isFirstRender = useRef(true);
    const perPageRef = useRef(perPage);
    perPageRef.current = perPage;
    const fileInputRef = useRef(null);

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [clientFileError, setClientFileError] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        _method: 'post',
        nama_dokumen: '',
        file_dokumen_pdf: null,
    });

    const rows = unduhans?.data || [];

    const applyFilters = (next = {}) => {
        const params = {
            search: next.search !== undefined ? next.search : search,
            per_page: next.per_page !== undefined ? next.per_page : perPageRef.current,
            page: next.page !== undefined ? next.page : 1,
        };

        const cleaned = {};
        if (params.search) cleaned.search = params.search;
        if (params.per_page && Number(params.per_page) !== 10) cleaned.per_page = params.per_page;
        if (params.page && Number(params.page) > 1) cleaned.page = params.page;

        setTableLoading(true);
        router.get('/admin/unduhan', cleaned, {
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
        }, 300);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(deleteTarget);
        if (!hasOverlay) {
            return;
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (drawerOpen && !form.processing) {
                setDrawerOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [drawerOpen, form.processing, deleteTarget, deleting]);

    const openCreateDrawer = () => {
        setEditingItem(null);
        setClientFileError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        form.setData({
            _method: 'post',
            nama_dokumen: '',
            file_dokumen_pdf: null,
        });
        form.clearErrors();
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingItem(item);
        setClientFileError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        form.setData({
            _method: 'put',
            nama_dokumen: item.nama_dokumen || '',
            file_dokumen_pdf: null,
        });
        form.clearErrors();
        setDrawerOpen(true);
    };

    const handlePickedFile = (file) => {
        if (!file) {
            return;
        }
        const lowerName = file.name.toLowerCase();
        const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
        if (!isPdf) {
            setClientFileError('Hanya berkas berformat PDF (.pdf) yang diperbolehkan.');
            return;
        }
        if (file.size > MAX_PDF_BYTES) {
            setClientFileError('Ukuran berkas PDF melebihi batas maksimal 10 MB.');
            return;
        }
        setClientFileError('');
        form.setData('file_dokumen_pdf', file);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (clientFileError) {
            return;
        }

        const url = editingItem ? `/admin/unduhan/${editingItem.id}` : '/admin/unduhan';
        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setDrawerOpen(false);
                form.reset('file_dokumen_pdf');
            },
        });
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/unduhan/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title={title || 'Pusat Unduhan'}
            subtitle="Kelola dokumen publik berformat PDF seperti formulir, brosur, panduan, dan tata tertib."
            headerActions={
                <CmsButton
                    hierarchy="primary"
                    size="md"
                    prefixIcon={<IconPlus size={16} />}
                    onClick={openCreateDrawer}
                >
                    Unggah Dokumen
                </CmsButton>
            }
        >
            <div className="space-y-5 text-content-primary">
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Pusat Unduhan)"
                    description="Judul utama dan teks pengantar di atas daftar dokumen unduhan portal publik."
                    header={header}
                    submitUrl="/admin/unduhan/header"
                    judulPlaceholder="Masukkan judul header pusat unduhan..."
                />

                {/* CARD 2: Katalog Dokumen Unduhan */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    <div className="px-5 py-4 border-b border-stroke-card flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-bold text-content-primary">
                                Daftar Dokumen Unduhan
                            </h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Menampilkan {unduhans?.from ?? 0}-{unduhans?.to ?? 0} dari {unduhans?.total ?? 0} dokumen PDF
                            </p>
                        </div>
                    </div>

                    {/* Toolbar Pencarian */}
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
                                placeholder="Cari nama dokumen..."
                                className="w-full h-10 pl-9 pr-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        {search && (
                            <CmsButton
                                hierarchy="secondary"
                                size="md"
                                prefixIcon={<IconRefresh size={16} />}
                                onClick={() => setSearch('')}
                            >
                                Reset
                            </CmsButton>
                        )}
                    </div>

                    {/* Tabel Dokumen */}
                    <div className={`overflow-x-auto ${tableLoading ? 'opacity-60' : ''}`}>
                        {rows.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center space-y-2.5 max-w-md mx-auto">
                                    <IconDownload size={32} className="mx-auto text-content-disabled mb-1" />
                                    <p className="text-base font-semibold text-content-primary">
                                        {search ? 'Dokumen tidak ditemukan' : 'Belum ada dokumen unduhan'}
                                    </p>
                                    <p className="text-sm text-content-secondary leading-relaxed">
                                        {search
                                            ? 'Tidak ada dokumen unduhan yang sesuai dengan kata kunci pencarian.'
                                            : 'Mulai unggah berkas PDF seperti panduan, formulir, atau brosur agar dapat diunduh publik.'}
                                    </p>
                                    <div className="pt-1">
                                        {search ? (
                                            <CmsButton
                                                hierarchy="secondary"
                                                size="sm"
                                                prefixIcon={<IconRefresh size={14} />}
                                                onClick={() => setSearch('')}
                                            >
                                                Reset Pencarian
                                            </CmsButton>
                                        ) : (
                                            <CmsButton
                                                hierarchy="secondary"
                                                size="sm"
                                                prefixIcon={<IconPlus size={14} />}
                                                onClick={openCreateDrawer}
                                            >
                                                Unggah Dokumen Pertama
                                            </CmsButton>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-stroke-card bg-surface-secondary text-xs font-semibold uppercase tracking-wider text-content-primary">
                                        <th className="py-3 px-5">Dokumen PDF</th>
                                        <th className="py-3 px-4">Tanggal Diperbarui</th>
                                        <th className="py-3 px-5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {rows.map((item) => (
                                        <tr key={item.id} className="hover:bg-surface-secondary/60 transition">
                                            <td className="py-3.5 px-5 align-middle">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-10 h-10 rounded-lg border border-negative-200 bg-negative-50 flex items-center justify-center shrink-0 text-negative-600 shadow-xs">
                                                        <IconFileTypePdf size={20} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-content-primary truncate">
                                                            {item.nama_dokumen}
                                                        </div>
                                                        <div className="text-xs text-content-secondary truncate mt-0.5">
                                                            {extractFileName(item.file_dokumen_pdf)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 align-middle whitespace-nowrap text-sm text-content-secondary">
                                                {formatTanggal(item.updated_at || item.created_at)}
                                            </td>
                                            <td className="py-3.5 px-5 align-middle whitespace-nowrap text-right">
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    {isSafePublicUrl(item.file_dokumen_pdf) && (
                                                        <a
                                                            href={item.file_dokumen_pdf}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Buka PDF di tab baru"
                                                            aria-label={`Buka PDF ${item.nama_dokumen}`}
                                                            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-brand-600 hover:text-brand-600 hover:bg-brand-500/10 transition"
                                                        >
                                                            <IconExternalLink size={16} />
                                                        </a>
                                                    )}
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="warning"
                                                        size="icon-sm"
                                                        title="Edit dokumen"
                                                        aria-label={`Edit ${item.nama_dokumen}`}
                                                        onClick={() => openEditDrawer(item)}
                                                        prefixIcon={<IconEdit size={16} />}
                                                    />
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        title="Hapus dokumen"
                                                        aria-label={`Hapus ${item.nama_dokumen}`}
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
                    {(unduhans?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 bg-surface-primary border-t border-stroke-card">
                            <TailwindPagination
                                theme="hifi"
                                currentPage={unduhans?.current_page || 1}
                                totalPages={unduhans?.last_page || 1}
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

            {/* Slide-Over Drawer Unggah / Edit Dokumen */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1.5px] transition-opacity"
                            onClick={() => !form.processing && setDrawerOpen(false)}
                        />
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="unduhan-drawer-title"
                            className="relative z-10 w-full max-w-lg bg-surface-primary h-full border-l border-stroke-card flex flex-col shadow-2xl"
                        >
                            <div className="px-6 py-4 border-b border-stroke-card flex items-start justify-between gap-3 shrink-0">
                                <div>
                                    <h3
                                        id="unduhan-drawer-title"
                                        className="text-base sm:text-lg font-bold text-content-primary"
                                    >
                                        {editingItem ? 'Edit Dokumen Unduhan' : 'Unggah Dokumen Baru'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        {editingItem
                                            ? 'Ubah nama dokumen atau unggah berkas PDF pengganti.'
                                            : 'Tambahkan berkas PDF agar dapat diunduh publik (maksimal 10 MB).'}
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    disabled={form.processing}
                                    onClick={() => setDrawerOpen(false)}
                                    aria-label="Tutup panel"
                                    prefixIcon={<IconX size={16} />}
                                />
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 text-content-primary">
                                    <div>
                                        <label
                                            htmlFor="unduhan-nama"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Nama Dokumen <span className="text-content-negative">*</span>
                                        </label>
                                        <input
                                            id="unduhan-nama"
                                            type="text"
                                            value={form.data.nama_dokumen}
                                            onChange={(e) => form.setData('nama_dokumen', e.target.value)}
                                            placeholder="Masukkan judul dokumen yang mudah dikenali..."
                                            maxLength={200}
                                            className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.nama_dokumen
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.nama_dokumen && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.nama_dokumen}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-content-primary mb-1.5">
                                            Berkas PDF{' '}
                                            {!editingItem && <span className="text-content-negative">*</span>}
                                        </label>

                                        {isSafePublicUrl(editingItem?.file_dokumen_pdf) && !form.data.file_dokumen_pdf && (
                                            <div className="mb-3 p-3 rounded-xl border border-stroke-card bg-surface-secondary flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="w-8 h-8 rounded-lg border border-negative-200 bg-negative-50 flex items-center justify-center shrink-0 text-negative-600">
                                                        <IconFileTypePdf size={18} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-semibold text-content-primary truncate">
                                                            Berkas saat ini:{' '}
                                                            {extractFileName(editingItem.file_dokumen_pdf)}
                                                        </p>
                                                        <p className="text-xs text-content-secondary">
                                                            Biarkan kosong jika tidak ingin mengganti berkas.
                                                        </p>
                                                    </div>
                                                </div>
                                                <a
                                                    href={editingItem.file_dokumen_pdf}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs font-semibold text-brand-600 hover:text-brand-700 underline shrink-0"
                                                >
                                                    Buka
                                                </a>
                                            </div>
                                        )}

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="application/pdf,.pdf"
                                            className="hidden"
                                            onChange={(e) => {
                                                const picked = e.target.files?.[0];
                                                handlePickedFile(picked);
                                                e.target.value = '';
                                            }}
                                        />

                                        <div
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setDragOver(true);
                                            }}
                                            onDragLeave={() => setDragOver(false)}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                setDragOver(false);
                                                handlePickedFile(e.dataTransfer.files?.[0]);
                                            }}
                                            className={`p-5 rounded-xl border border-dashed flex flex-col justify-center items-center text-center transition-colors ${
                                                dragOver
                                                    ? 'border-brand-500 bg-brand-50/50'
                                                    : 'border-stroke-input bg-surface-primary hover:border-brand-300'
                                            }`}
                                        >
                                            {form.data.file_dokumen_pdf ? (
                                                <div className="w-full space-y-3">
                                                    <div className="p-3 rounded-lg border border-stroke-card bg-surface-secondary flex items-center gap-3 text-left">
                                                        <div className="w-10 h-10 rounded-lg border border-negative-200 bg-negative-50 flex items-center justify-center shrink-0 text-negative-600 shadow-xs">
                                                            <IconFileTypePdf size={20} />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-semibold text-content-primary truncate">
                                                                {form.data.file_dokumen_pdf.name}
                                                            </p>
                                                            <p className="text-xs text-content-secondary mt-0.5">
                                                                {formatFileSize(form.data.file_dokumen_pdf.size)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-content-secondary">
                                                        Unggah atau seret file PDF baru ke kotak ini untuk mengganti.
                                                    </p>
                                                    <div className="space-y-2">
                                                        <CmsButton
                                                            hierarchy="secondary"
                                                            size="md"
                                                            prefixIcon={<IconUpload size={16} className="text-brand-500" />}
                                                            onClick={() => fileInputRef.current?.click()}
                                                            className="w-full"
                                                        >
                                                            Ganti Berkas PDF
                                                        </CmsButton>
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            size="sm"
                                                            onClick={() => {
                                                                form.setData('file_dokumen_pdf', null);
                                                                setClientFileError('');
                                                                if (fileInputRef.current) {
                                                                    fileInputRef.current.value = '';
                                                                }
                                                            }}
                                                            className="w-full"
                                                        >
                                                            Batal Ganti
                                                        </CmsButton>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-full max-w-xs space-y-3">
                                                    <div className="w-10 h-10 mx-auto rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-500 shadow-xs">
                                                        <IconUpload size={18} stroke={1.8} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-bold text-content-primary">
                                                            Unggah Berkas PDF
                                                        </p>
                                                        <p className="text-xs text-content-secondary">
                                                            Unggah atau seret dan lepas ke dalam kotak ini.
                                                        </p>
                                                    </div>
                                                    <CmsButton
                                                        hierarchy="primary"
                                                        size="md"
                                                        onClick={() => fileInputRef.current?.click()}
                                                        className="w-full"
                                                    >
                                                        Pilih Berkas PDF
                                                    </CmsButton>
                                                </div>
                                            )}

                                            <p className="mt-3 text-xs text-content-tertiary">
                                                Format PDF (.pdf) · Ukuran maksimal 10 MB
                                            </p>
                                        </div>

                                        {form.data.file_dokumen_pdf && (
                                            <div className="mt-2 flex justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        form.setData('file_dokumen_pdf', null);
                                                        setClientFileError('');
                                                    }}
                                                    className="text-xs font-medium text-content-secondary hover:text-content-primary underline"
                                                >
                                                    Batalkan pilihan berkas baru
                                                </button>
                                            </div>
                                        )}

                                        {(clientFileError || form.errors.file_dokumen_pdf) && (
                                            <p className="text-xs text-content-negative mt-1.5">
                                                {clientFileError || form.errors.file_dokumen_pdf}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="px-6 py-4 bg-surface-secondary border-t border-stroke-card flex items-center justify-end gap-2">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={form.processing}
                                        onClick={() => setDrawerOpen(false)}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={form.processing}
                                    >
                                        {editingItem ? 'Perbarui Dokumen' : 'Simpan Dokumen'}
                                    </CmsButton>
                                </div>
                            </form>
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
                            aria-labelledby="unduhan-delete-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-md bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl"
                        >
                            <div className="px-5 py-3.5 border-b border-stroke-card">
                                <h3
                                    id="unduhan-delete-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Hapus Dokumen Unduhan?
                                </h3>
                            </div>
                            <div className="p-5 space-y-4">
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Apakah Anda yakin ingin menghapus dokumen{' '}
                                    <span className="font-semibold text-content-primary">
                                        "{deleteTarget.nama_dokumen}"
                                    </span>
                                    ? Berkas PDF terkait juga akan dihapus dari penyimpanan.
                                </p>
                                <div className="pt-3 border-t border-stroke-card flex items-center justify-end gap-2">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="sm"
                                        disabled={deleting}
                                        onClick={() => setDeleteTarget(null)}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        hierarchy="primary"
                                        tone="danger"
                                        size="sm"
                                        loading={deleting}
                                        onClick={confirmDelete}
                                    >
                                        Hapus Dokumen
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
