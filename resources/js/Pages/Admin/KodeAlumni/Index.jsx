import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCheck,
    IconCopy,
    IconEdit,
    IconInfoCircle,
    IconKey,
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
import EmptyState from '@/Components/EmptyState';

function formatTanggalIndo(dateValue) {
    if (!dateValue) return '-';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return String(dateValue);
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

export default function KodeAlumniIndex({ title = 'Kode Alumni', kodes = [] }) {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [copiedId, setCopiedId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

    const filteredKodes = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return kodes;
        return kodes.filter((item) =>
            String(item.kode_validasi || '').toLowerCase().includes(q)
        );
    }, [kodes, searchQuery]);

    const form = useForm({
        kode_validasi: '',
    });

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
            if (deleteTarget !== null && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (drawerOpen && !form.processing) {
                closeDrawer();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [drawerOpen, deleteTarget, deleting, form.processing]);

    const openCreateDrawer = () => {
        setEditingItem(null);
        form.setData('kode_validasi', '');
        form.clearErrors();
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingItem(item);
        form.setData('kode_validasi', item.kode_validasi || '');
        form.clearErrors();
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        if (form.processing) return;
        setDrawerOpen(false);
        setEditingItem(null);
        form.clearErrors();
    };

    const generatePasskey = () => {
        const year = new Date().getFullYear();
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let suffix = '';
        for (let i = 0; i < 4; i += 1) {
            suffix += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        form.setData('kode_validasi', `PGRI-${year}-${suffix}`);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            form.put(`/admin/kode-alumni/${editingItem.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setDrawerOpen(false);
                    setEditingItem(null);
                },
            });
            return;
        }

        form.post('/admin/kode-alumni', {
            preserveScroll: true,
            onSuccess: () => {
                setDrawerOpen(false);
            },
        });
    };

    const handleDelete = () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        router.delete(`/admin/kode-alumni/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const handleCopy = (item) => {
        if (!item?.kode_validasi) return;
        navigator.clipboard?.writeText(item.kode_validasi);
        setCopiedId(item.id);
        setTimeout(() => {
            setCopiedId((prev) => (prev === item.id ? null : prev));
        }, 2000);
    };

    return (
        <AdminLayout
            title={title}
            subtitle="Kelola kode validasi (passkey) sebagai kunci akses pengisian kuesioner Tracer Study alumni."
            headerActions={
                <CmsButton
                    hierarchy="primary"
                    size="md"
                    prefixIcon={<IconPlus size={16} />}
                    onClick={openCreateDrawer}
                >
                    Tambah Kode Alumni
                </CmsButton>
            }
        >
            <div className="space-y-5">
                {/* Info Panduan Singkat */}
                <div className="bg-brand-50/70 border border-brand-200 rounded-xl px-4 py-3.5 flex items-start gap-3">
                    <IconInfoCircle size={18} className="text-brand-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-content-secondary leading-relaxed">
                        <span className="font-semibold text-content-primary">Cara Kerja Passkey Alumni: </span>
                        Bagikan salah satu kode di bawah ini kepada alumni melalui grup WhatsApp angkatan. Alumni wajib memasukkan kode validasi yang sesuai di halaman publik{' '}
                        <span className="font-mono font-semibold text-brand-700">/tracer-study</span> sebelum mengisi kuesioner.
                    </div>
                </div>

                {/* Katalog Kode Alumni (Tab + View Switcher + Pencarian + Tabel/Grid) */}
                <section className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden">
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

                    <div className="px-5 py-3 bg-surface-primary border-b border-stroke-card flex flex-wrap items-center justify-between gap-2.5">
                        <div className="relative w-full sm:w-72">
                            <IconSearch
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari kode validasi (passkey)..."
                                className="w-full h-10 pl-9 pr-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        {searchQuery && (
                            <CmsButton
                                type="button"
                                hierarchy="tertiary"
                                tone="brand"
                                size="md"
                                prefixIcon={<IconRefresh size={15} />}
                                onClick={() => setSearchQuery('')}
                            >
                                Reset Filter
                            </CmsButton>
                        )}
                    </div>

                    {filteredKodes.length === 0 ? (
                        <EmptyState
                            compact
                            title={kodes.length === 0 ? 'Belum Ada Kode Alumni' : 'Kode Tidak Ditemukan'}
                            description={
                                kodes.length === 0
                                    ? 'Tambahkan kode validasi (passkey) agar alumni dapat membuka formulir kuesioner Tracer Study.'
                                    : 'Tidak ada kode validasi yang sesuai dengan kata kunci pencarian.'
                            }
                            actionText={kodes.length === 0 ? 'Tambah Kode Pertama' : 'Reset Filter'}
                            actionIcon={kodes.length === 0 ? <IconPlus size={15} /> : <IconRefresh size={15} />}
                            actionVariant="outline"
                            onAction={kodes.length === 0 ? openCreateDrawer : () => setSearchQuery('')}
                            className="py-10 sm:py-12 px-4"
                        />
                    ) : viewMode === 'table' ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] table-fixed text-center border-collapse">
                                <thead>
                                    <tr className="bg-surface-secondary border-b border-stroke-card text-content-primary">
                                        <th style={{ width: '25%' }} className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-center">
                                            No
                                        </th>
                                        <th style={{ width: '25%' }} className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-center">
                                            Kode Validasi (Passkey)
                                        </th>
                                        <th style={{ width: '25%' }} className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-center">
                                            Terakhir Diperbarui
                                        </th>
                                        <th style={{ width: '25%' }} className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-center">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {filteredKodes.map((item, idx) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-surface-secondary/50 transition-colors"
                                        >
                                            <td className="py-3.5 px-4 text-center text-xs font-medium text-content-tertiary">
                                                {idx + 1}
                                            </td>
                                            <td className="py-3.5 px-4 text-center">
                                                <div className="inline-flex items-center justify-center gap-2">
                                                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-brand-50 border border-brand-200 font-mono text-sm font-bold text-brand-700 tracking-wide">
                                                        <IconKey size={14} className="text-brand-500 shrink-0" />
                                                        <span>{item.kode_validasi}</span>
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(item)}
                                                        title="Salin kode validasi"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-stroke-card bg-surface-primary text-content-secondary hover:text-brand-600 hover:border-brand-300 transition cursor-pointer"
                                                    >
                                                        {copiedId === item.id ? (
                                                            <>
                                                                <IconCheck size={13} className="text-content-positive" />
                                                                <span className="text-content-positive">Tersalin</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <IconCopy size={13} />
                                                                <span>Salin</span>
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 text-center text-xs text-content-secondary whitespace-nowrap">
                                                {formatTanggalIndo(item.updated_at || item.created_at)}
                                            </td>
                                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                                <div className="inline-flex items-center justify-center gap-1">
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="warning"
                                                        size="icon-sm"
                                                        title="Ubah kode validasi"
                                                        onClick={() => openEditDrawer(item)}
                                                    >
                                                        <IconEdit size={16} />
                                                    </CmsButton>
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        disabled={kodes.length <= 1}
                                                        title={
                                                            kodes.length <= 1
                                                                ? 'Minimal harus ada 1 kode aktif'
                                                                : 'Hapus kode validasi'
                                                        }
                                                        onClick={() => setDeleteTarget(item)}
                                                    >
                                                        <IconTrash size={16} />
                                                    </CmsButton>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        /* Mode Galeri Grid */
                        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredKodes.map((item, idx) => (
                                <div
                                    key={item.id}
                                    className="rounded-xl border border-stroke-card bg-surface-primary p-4 flex flex-col justify-between gap-4 shadow-xs hover:border-brand-300 transition-colors"
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-content-tertiary">
                                                Passkey #{idx + 1}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleCopy(item)}
                                                title="Salin kode validasi"
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-stroke-card bg-surface-primary text-content-secondary hover:text-brand-600 hover:border-brand-300 transition cursor-pointer"
                                            >
                                                {copiedId === item.id ? (
                                                    <>
                                                        <IconCheck size={13} className="text-content-positive" />
                                                        <span className="text-content-positive">Tersalin</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <IconCopy size={13} />
                                                        <span>Salin</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        <div>
                                            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-50 border border-brand-200 font-mono text-sm font-bold text-brand-700 tracking-wide">
                                                <IconKey size={14} className="text-brand-500 shrink-0" />
                                                <span>{item.kode_validasi}</span>
                                            </span>
                                            <p className="text-xs text-content-secondary mt-2.5">
                                                Diperbarui: {formatTanggalIndo(item.updated_at || item.created_at)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="pt-2.5 border-t border-stroke-card flex items-center justify-end gap-1">
                                        <CmsButton
                                            hierarchy="tertiary"
                                            tone="warning"
                                            size="icon-sm"
                                            title="Ubah kode validasi"
                                            onClick={() => openEditDrawer(item)}
                                        >
                                            <IconEdit size={16} />
                                        </CmsButton>
                                        <CmsButton
                                            hierarchy="tertiary"
                                            tone="danger"
                                            size="icon-sm"
                                            disabled={kodes.length <= 1}
                                            title={
                                                kodes.length <= 1
                                                    ? 'Minimal harus ada 1 kode aktif'
                                                    : 'Hapus kode validasi'
                                            }
                                            onClick={() => setDeleteTarget(item)}
                                        >
                                            <IconTrash size={16} />
                                        </CmsButton>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Slide-Over Drawer: Tambah / Edit Kode Alumni */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px] transition-opacity"
                            onClick={closeDrawer}
                        />
                        <div className="relative z-[70] w-full max-w-md bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col">
                            <div className="px-5 py-4 border-b border-stroke-card bg-surface-primary flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-content-primary">
                                        {editingItem ? 'Ubah Kode Alumni' : 'Tambah Kode Alumni'}
                                    </h2>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Gunakan kombinasi huruf kapital & angka yang mudah dibagikan ke alumni.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={closeDrawer}
                                    disabled={form.processing}
                                    aria-label="Tutup panel"
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
                                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="text-sm font-medium text-content-primary">
                                                Kode Validasi (Passkey) <span className="text-content-negative">*</span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={generatePasskey}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline cursor-pointer"
                                            >
                                                <IconRefresh size={13} />
                                                <span>Buat Otomatis</span>
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            maxLength={50}
                                            value={form.data.kode_validasi}
                                            onChange={(e) =>
                                                form.setData('kode_validasi', e.target.value.toUpperCase())
                                            }
                                            placeholder="Contoh: PGRI-ALUMNI-2026"
                                            className={`w-full h-10 px-3 font-mono text-sm font-semibold rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                                                form.errors.kode_validasi
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        <p className="mt-1 text-xs text-content-tertiary">
                                            Minimal 4 karakter. Otomatis disimpan dalam huruf kapital tanpa spasi berlebih.
                                        </p>
                                        {form.errors.kode_validasi && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {form.errors.kode_validasi}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="px-5 py-4 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                    <CmsButton
                                        type="button"
                                        hierarchy="tertiary"
                                        size="md"
                                        onClick={closeDrawer}
                                        disabled={form.processing}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={form.processing}
                                    >
                                        {form.processing
                                            ? 'Menyimpan...'
                                            : editingItem
                                              ? 'Simpan Perubahan'
                                              : 'Simpan Kode'}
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
                                        Hapus Kode Alumni?
                                    </h3>
                                    <p className="text-xs sm:text-sm text-content-secondary mt-1 leading-relaxed">
                                        Kode <span className="font-mono font-bold text-content-primary">{deleteTarget.kode_validasi}</span> akan dihapus dan tidak dapat digunakan lagi oleh alumni untuk membuka kuesioner.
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
