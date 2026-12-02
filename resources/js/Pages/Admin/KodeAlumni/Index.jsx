import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconCheck,
    IconCopy,
    IconEdit,
    IconInfoCircle,
    IconKey,
    IconPlus,
    IconRefresh,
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

                {/* Tabel Kode Alumni */}
                <div className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden">
                    <div className="px-5 py-4 border-b border-stroke-card flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-bold text-content-primary">
                                Daftar Kode Validasi Aktif
                            </h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Total {kodes.length} passkey terdaftar yang dapat digunakan oleh alumni.
                            </p>
                        </div>
                    </div>

                    {kodes.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-surface-secondary border-b border-stroke-card">
                                        <th className="py-3 px-5 text-xs font-semibold text-content-secondary uppercase tracking-wider w-16">
                                            No
                                        </th>
                                        <th className="py-3 px-4 text-xs font-semibold text-content-secondary uppercase tracking-wider">
                                            Kode Validasi (Passkey)
                                        </th>
                                        <th className="py-3 px-4 text-xs font-semibold text-content-secondary uppercase tracking-wider">
                                            Terakhir Diperbarui
                                        </th>
                                        <th className="py-3 px-5 text-xs font-semibold text-content-secondary uppercase tracking-wider text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {kodes.map((item, idx) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-surface-secondary/50 transition-colors"
                                        >
                                            <td className="py-3.5 px-5 text-xs font-medium text-content-tertiary">
                                                {idx + 1}
                                            </td>
                                            <td className="py-3.5 px-4">
                                                <div className="inline-flex items-center gap-2">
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
                                            <td className="py-3.5 px-4 text-xs text-content-secondary whitespace-nowrap">
                                                {formatTanggalIndo(item.updated_at || item.created_at)}
                                            </td>
                                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center justify-end gap-1">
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
                        <EmptyState
                            compact
                            title="Belum Ada Kode Alumni"
                            description="Tambahkan kode validasi (passkey) agar alumni dapat membuka formulir kuesioner Tracer Study."
                            actionText="Tambah Kode Pertama"
                            actionIcon={<IconPlus size={15} />}
                            actionVariant="outline"
                            onAction={openCreateDrawer}
                            className="py-10 sm:py-12 px-4"
                        />
                    )}
                </div>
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
