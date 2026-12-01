import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import { IconCheck, IconEdit, IconPlus, IconTrash, IconX } from '@tabler/icons-react';
import CmsButton from '@/Components/Admin/CmsButton';
import EmptyState from '@/Components/EmptyState';

/**
 * Slide-Over Drawer Kelola Kategori reusable (mendukung mode Lo-Fi & Hi-Fi).
 */
export default function CategoryManagerDrawer({
    open,
    onClose,
    title = 'Kelola Kategori',
    subtitle = 'Tambah, ubah nama, atau saring item berdasarkan kategori.',
    itemLabel = 'item',
    countKey,
    kategoris = [],
    baseUrl,
    onSelectFilter,
    theme = 'hifi',
}) {
    const isLofi = theme === 'lofi';
    const [editingId, setEditingId] = useState(null);
    const [editingName, setEditingName] = useState('');
    const [updating, setUpdating] = useState(false);
    const [editError, setEditError] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const createForm = useForm({
        nama_kategori: '',
    });

    const closeDrawer = () => {
        setEditingId(null);
        setEditingName('');
        setEditError('');
        createForm.reset();
        createForm.clearErrors();
        onClose?.();
    };

    useEffect(() => {
        if (!open && !deleteTarget) {
            return undefined;
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (open && !createForm.processing && !updating) {
                if (editingId !== null) {
                    setEditingId(null);
                    setEditingName('');
                    setEditError('');
                } else {
                    closeDrawer();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, deleteTarget, deleting, createForm.processing, updating, editingId]);

    const handleCreate = (e) => {
        e.preventDefault();
        createForm.post(baseUrl, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => createForm.reset('nama_kategori'),
        });
    };

    const handleSaveEdit = (kat) => {
        const trimmed = editingName.trim();
        if (!trimmed) {
            setEditError('Nama kategori wajib diisi.');
            return;
        }
        if (trimmed.length > 100) {
            setEditError('Nama kategori maksimal 100 karakter.');
            return;
        }
        setUpdating(true);
        setEditError('');
        router.put(
            `${baseUrl}/${kat.id}`,
            { nama_kategori: trimmed },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setEditingId(null);
                    setEditingName('');
                },
                onError: (errs) => {
                    setEditError(errs.nama_kategori || 'Gagal memperbarui kategori.');
                },
                onFinish: () => setUpdating(false),
            }
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting || Number(deleteTarget[countKey] || 0) > 0) {
            return;
        }
        setDeleting(true);
        router.delete(`${baseUrl}/${deleteTarget.id}`, {
            preserveScroll: true,
            preserveState: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    if (!open && !deleteTarget) {
        return null;
    }

    const borderCls = isLofi ? 'border-neutral-200' : 'border-stroke-card';
    const textPrimary = isLofi ? 'text-neutral-900' : 'text-content-primary';
    const textSecondary = isLofi ? 'text-neutral-500' : 'text-content-secondary';

    return (
        <>
            {open && createPortal(
                <div className="fixed inset-0 z-[60]">
                    <div
                        className={`fixed inset-0 ${isLofi ? 'bg-neutral-950/40' : 'bg-brand-900/35'} backdrop-blur-[1.5px] transition-opacity`}
                        onClick={() => !createForm.processing && !updating && closeDrawer()}
                    />
                    <aside
                        className={`fixed top-0 right-0 bottom-0 z-[70] w-full max-w-md bg-white border-l ${isLofi ? 'border-neutral-300' : 'border-stroke-card'} shadow-2xl flex flex-col`}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className={`px-5 py-4 border-b ${borderCls} flex items-center justify-between shrink-0`}>
                            <div>
                                <h3 className={`text-base sm:text-lg font-bold ${textPrimary}`}>{title}</h3>
                                <p className={`text-xs ${textSecondary} mt-0.5`}>{subtitle}</p>
                            </div>
                            <CmsButton
                                theme={theme}
                                hierarchy="tertiary"
                                size="icon-sm"
                                onClick={closeDrawer}
                                disabled={createForm.processing || updating}
                                aria-label="Tutup panel kategori"
                                prefixIcon={<IconX size={16} />}
                            />
                        </div>

                        <div className="p-5 space-y-4 overflow-y-auto flex-1">
                            <form onSubmit={handleCreate} noValidate className="space-y-1.5">
                                <label htmlFor="kategori_baru_input" className={`block text-sm font-medium ${textPrimary}`}>
                                    Tambah Kategori Baru <span className={isLofi ? 'text-neutral-500' : 'text-content-negative'}>*</span>
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        id="kategori_baru_input"
                                        type="text"
                                        maxLength={100}
                                        value={createForm.data.nama_kategori}
                                        onChange={(e) => createForm.setData('nama_kategori', e.target.value)}
                                        placeholder="Masukkan nama kategori..."
                                        className={`flex-1 h-10 px-3 text-sm rounded-md border bg-white ${textPrimary} placeholder:text-neutral-400 focus:outline-none ${
                                            isLofi
                                                ? 'border-neutral-300 focus:border-neutral-800 focus:ring-2 focus:ring-neutral-200'
                                                : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                        }`}
                                    />
                                    <CmsButton
                                        theme={theme}
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        prefixIcon={<IconPlus size={16} />}
                                        loading={createForm.processing}
                                        className="shrink-0"
                                    >
                                        Tambah
                                    </CmsButton>
                                </div>
                                {createForm.errors.nama_kategori && (
                                    <p className={`text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                        {createForm.errors.nama_kategori}
                                    </p>
                                )}
                            </form>

                            <div className={`divide-y ${isLofi ? 'divide-neutral-200 border-neutral-300' : 'divide-stroke-card border-stroke-card'} border rounded-lg overflow-hidden`}>
                                {kategoris.length === 0 ? (
                                    <EmptyState
                                        compact
                                        title="Belum Ada Kategori"
                                        description="Gunakan kolom input di atas untuk menambahkan kategori baru."
                                    />
                                ) : (
                                    kategoris.map((kat) => {
                                        const count = Number(kat[countKey] || 0);
                                        const inUse = count > 0;
                                        const isEditing = editingId === kat.id;

                                        if (isEditing) {
                                            return (
                                                <div key={kat.id} className={`p-3 ${isLofi ? 'bg-neutral-50' : 'bg-brand-50/50'} space-y-2`}>
                                                    <div className="flex items-center gap-1.5">
                                                        <input
                                                            type="text"
                                                            maxLength={100}
                                                            autoFocus
                                                            value={editingName}
                                                            onChange={(e) => {
                                                                setEditError('');
                                                                setEditingName(e.target.value);
                                                            }}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    e.preventDefault();
                                                                    handleSaveEdit(kat);
                                                                }
                                                            }}
                                                            aria-label={`Ubah nama kategori ${kat.nama_kategori}`}
                                                            className={`flex-1 h-8 px-2.5 text-sm rounded-md border bg-white ${textPrimary} focus:outline-none ${
                                                                isLofi ? 'border-neutral-400 focus:border-neutral-900' : 'border-stroke-input focus:border-brand-500'
                                                            }`}
                                                        />
                                                        <CmsButton
                                                            theme={theme}
                                                            hierarchy="tertiary"
                                                            size="sm"
                                                            disabled={updating}
                                                            onClick={() => {
                                                                setEditingId(null);
                                                                setEditingName('');
                                                                setEditError('');
                                                            }}
                                                        >
                                                            Batal
                                                        </CmsButton>
                                                        <CmsButton
                                                            theme={theme}
                                                            hierarchy="primary"
                                                            size="sm"
                                                            prefixIcon={<IconCheck size={14} />}
                                                            loading={updating}
                                                            onClick={() => handleSaveEdit(kat)}
                                                        >
                                                            Simpan
                                                        </CmsButton>
                                                    </div>
                                                    {editError && (
                                                        <p className={`text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                                            {editError}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        }

                                        return (
                                            <div key={kat.id} className={`px-3.5 py-3 flex items-center justify-between gap-2 ${isLofi ? 'hover:bg-neutral-50' : 'hover:bg-brand-50/40'} transition-colors`}>
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className={`text-sm font-semibold ${textPrimary} truncate`}>
                                                        {kat.nama_kategori}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            onSelectFilter?.(String(kat.id));
                                                            closeDrawer();
                                                        }}
                                                        title={`Tampilkan ${itemLabel} dalam kategori ini`}
                                                        className={
                                                            isLofi
                                                                ? 'text-xs px-2 py-0.5 rounded border border-neutral-300 bg-neutral-100 text-neutral-700 font-medium hover:bg-neutral-200 transition shrink-0'
                                                                : 'text-xs px-2.5 py-0.5 rounded-full border border-brand-500/20 bg-brand-500/10 text-brand-600 font-medium hover:bg-brand-500/15 transition shrink-0'
                                                        }
                                                    >
                                                        {count} {itemLabel}
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <CmsButton
                                                        theme={theme}
                                                        hierarchy="tertiary"
                                                        tone={isLofi ? 'default' : 'warning'}
                                                        size="icon-sm"
                                                        onClick={() => {
                                                            setEditingId(kat.id);
                                                            setEditingName(kat.nama_kategori);
                                                            setEditError('');
                                                        }}
                                                        title="Ubah nama kategori"
                                                        aria-label={`Ubah nama kategori ${kat.nama_kategori}`}
                                                        prefixIcon={<IconEdit size={15} />}
                                                    />

                                                    {inUse ? (
                                                        <span className={`text-xs px-2 py-0.5 rounded-full border select-none ${
                                                            isLofi ? 'bg-neutral-100 text-neutral-500 border-neutral-200' : 'bg-surface-secondary text-content-tertiary border-stroke-card'
                                                        }`}>
                                                            Digunakan
                                                        </span>
                                                    ) : (
                                                        <CmsButton
                                                            theme={theme}
                                                            hierarchy="tertiary"
                                                            tone={isLofi ? 'default' : 'danger'}
                                                            size="icon-sm"
                                                            onClick={() => setDeleteTarget(kat)}
                                                            title="Hapus kategori"
                                                            aria-label={`Hapus kategori ${kat.nama_kategori}`}
                                                            prefixIcon={<IconTrash size={15} />}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className={`px-5 py-3.5 border-t ${borderCls} bg-white text-xs ${textSecondary} leading-relaxed shrink-0`}>
                            Kategori yang masih digunakan tidak dapat dihapus, tetapi namanya tetap bisa diubah. Klik jumlah {itemLabel} untuk menyaring daftar.
                        </div>
                    </aside>
                </div>,
                document.body
            )}

            {deleteTarget && createPortal(
                <div
                    className={`fixed inset-0 z-[80] flex items-center justify-center ${isLofi ? 'bg-neutral-950/45' : 'bg-brand-900/40'} backdrop-blur-[1.5px] p-4`}
                    onClick={() => !deleting && setDeleteTarget(null)}
                >
                    <div
                        className={`w-full max-w-sm bg-white border ${isLofi ? 'border-neutral-300 rounded-lg' : 'border-stroke-card rounded-xl'} shadow-xl overflow-hidden`}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className={`px-5 py-3.5 border-b ${borderCls}`}>
                            <h3 className={`text-base font-bold ${textPrimary}`}>Hapus Kategori?</h3>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className={`text-sm ${isLofi ? 'text-neutral-600' : 'text-content-secondary'} leading-relaxed`}>
                                Kategori{' '}
                                <span className={`font-semibold ${textPrimary}`}>"{deleteTarget.nama_kategori}"</span>{' '}
                                akan dihapus permanen.
                            </p>
                            <div className={`pt-3 border-t ${borderCls} flex items-center justify-end gap-2`}>
                                <CmsButton
                                    theme={theme}
                                    hierarchy="secondary"
                                    size="sm"
                                    disabled={deleting}
                                    onClick={() => setDeleteTarget(null)}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    theme={theme}
                                    hierarchy="primary"
                                    tone={isLofi ? 'default' : 'danger'}
                                    size="sm"
                                    loading={deleting}
                                    onClick={confirmDelete}
                                >
                                    {deleting ? 'Menghapus...' : 'Hapus Kategori'}
                                </CmsButton>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}
