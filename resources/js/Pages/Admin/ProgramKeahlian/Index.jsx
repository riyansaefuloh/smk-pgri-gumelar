import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconArrowDown,
    IconArrowUp,
    IconAward,
    IconBolt,
    IconBook,
    IconBriefcase,
    IconCpu,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconEdit,
    IconEye,
    IconHammer,
    IconPencil,
    IconPhoto,
    IconPlus,
    IconSettings,
    IconTool,
    IconTrash,
    IconUpload,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_KOMPETENSI = 12;

const ICON_OPTIONS = [
    { value: 'build', label: 'Praktik & Perawatan', Icon: IconHammer },
    { value: 'settings', label: 'Pengaturan (Gear)', Icon: IconSettings },
    { value: 'bolt', label: 'Kelistrikan (Bolt)', Icon: IconBolt },
    { value: 'cpu', label: 'Sistem Digital (CPU)', Icon: IconCpu },
    { value: 'tool', label: 'Peralatan (Tool)', Icon: IconTool },
    { value: 'award', label: 'Sertifikasi (Award)', Icon: IconAward },
    { value: 'book', label: 'Kurikulum (Book)', Icon: IconBook },
    { value: 'briefcase', label: 'Industri (Briefcase)', Icon: IconBriefcase },
];

function renderKompetensiIcon(iconKey, size = 16) {
    const found = ICON_OPTIONS.find((opt) => opt.value === iconKey) || ICON_OPTIONS[0];
    const IconComp = found.Icon;
    return <IconComp size={size} />;
}

function ProgramThumbnail({ src, alt, className = 'w-20 h-14 rounded-md' }) {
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
                <IconPhoto size={20} className="text-content-disabled" />
            )}
        </div>
    );
}

/**
 * Halaman Program Keahlian — Versi Lo-Fi Monokrom
 * - Mode Edit ↔ Pratinjau Publik (Desktop / Mobile)
 * - Header Halaman Publik collapsible & simpan mandiri
 * - Daftar Program Keahlian + Editor Slide-Over lengkap dengan Builder Poin Kompetensi
 */
export default function ProgramKeahlianIndex({ title, programs = [], header }) {
    const [pageMode, setPageMode] = useState('edit'); // 'edit' | 'preview'
    const [previewDevice, setPreviewDevice] = useState('desktop');

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingProgram, setEditingProgram] = useState(null);
    const [previewTarget, setPreviewTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Poin kompetensi editor state di dalam Drawer Program
    const [kompetensiDraftOpen, setKompetensiDraftOpen] = useState(false);
    const [kompetensiEditIdx, setKompetensiEditIdx] = useState(null);
    const [kompetensiDraft, setKompetensiDraft] = useState({
        pilihan_icon: 'build',
        judul: '',
        deskripsi: '',
    });
    const [kompetensiError, setKompetensiError] = useState('');

    // Upload Foto Jurusan
    const fileInputRef = useRef(null);
    const [photoClientError, setPhotoClientError] = useState('');
    const [previewUrl, setPreviewUrl] = useState('');
    const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

    const programForm = useForm({
        _method: 'post',
        nama_program_keahlian: '',
        deskripsi_jurusan: '',
        prospek_karier: '',
        urutan_tampil: '1',
        foto_jurusan: null,
        poin_kompetensi: [],
    });

    useEffect(() => {
        if (!drawerOpen) {
            setPreviewUrl('');
            return undefined;
        }
        if (!programForm.data.foto_jurusan) {
            setPreviewUrl(editingProgram?.foto_jurusan || '');
            return undefined;
        }
        const objUrl = URL.createObjectURL(programForm.data.foto_jurusan);
        setPreviewUrl(objUrl);
        return () => URL.revokeObjectURL(objUrl);
    }, [drawerOpen, programForm.data.foto_jurusan, editingProgram?.foto_jurusan]);

    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(previewTarget) || Boolean(deleteTarget);
        document.body.style.overflow = hasOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [drawerOpen, previewTarget, deleteTarget]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') {
                return;
            }
            if (deleteTarget && !deleting) {
                setDeleteTarget(null);
                return;
            }
            if (previewTarget) {
                setPreviewTarget(null);
                return;
            }
            if (drawerOpen && !programForm.processing) {
                closeDrawer();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [deleteTarget, deleting, previewTarget, drawerOpen, programForm.processing]);

    const openCreateDrawer = () => {
        setEditingProgram(null);
        setPhotoClientError('');
        resetKompetensiDraft();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        programForm.clearErrors();
        programForm.setData({
            _method: 'post',
            nama_program_keahlian: '',
            deskripsi_jurusan: '',
            prospek_karier: '',
            urutan_tampil: String(programs.length + 1),
            foto_jurusan: null,
            poin_kompetensi: [],
        });
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingProgram(item);
        setPhotoClientError('');
        resetKompetensiDraft();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        programForm.clearErrors();
        programForm.setData({
            _method: 'put',
            nama_program_keahlian: item.nama_program_keahlian || '',
            deskripsi_jurusan: item.deskripsi_jurusan || '',
            prospek_karier: item.prospek_karier || '',
            urutan_tampil: String(item.urutan_tampil ?? 1),
            foto_jurusan: null,
            poin_kompetensi: Array.isArray(item.poin_kompetensi) ? item.poin_kompetensi : [],
        });
        setDrawerOpen(true);
    };

    const closeDrawer = () => {
        setDrawerOpen(false);
        setEditingProgram(null);
        setPhotoClientError('');
        resetKompetensiDraft();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        programForm.reset();
        programForm.clearErrors();
    };

    const resetKompetensiDraft = () => {
        setKompetensiDraftOpen(false);
        setKompetensiEditIdx(null);
        setKompetensiDraft({ pilihan_icon: 'build', judul: '', deskripsi: '' });
        setKompetensiError('');
    };

    const openAddKompetensi = () => {
        if (programForm.data.poin_kompetensi.length >= MAX_KOMPETENSI) {
            return;
        }
        setKompetensiEditIdx(null);
        setKompetensiDraft({ pilihan_icon: 'build', judul: '', deskripsi: '' });
        setKompetensiError('');
        setKompetensiDraftOpen(true);
    };

    const openEditKompetensi = (idx) => {
        const target = programForm.data.poin_kompetensi[idx];
        if (!target) {
            return;
        }
        setKompetensiEditIdx(idx);
        setKompetensiDraft({
            pilihan_icon: target.pilihan_icon || 'build',
            judul: target.judul || '',
            deskripsi: target.deskripsi || '',
        });
        setKompetensiError('');
        setKompetensiDraftOpen(true);
    };

    const saveKompetensiDraft = () => {
        const judul = kompetensiDraft.judul.trim();
        const deskripsi = kompetensiDraft.deskripsi.trim();

        if (!judul) {
            setKompetensiError('Judul poin kompetensi wajib diisi.');
            return;
        }
        if (judul.length > 120) {
            setKompetensiError('Judul poin kompetensi maksimal 120 karakter.');
            return;
        }

        const next = [...programForm.data.poin_kompetensi];
        const entry = {
            pilihan_icon: kompetensiDraft.pilihan_icon || 'build',
            judul,
            deskripsi,
        };

        if (kompetensiEditIdx !== null && kompetensiEditIdx >= 0 && kompetensiEditIdx < next.length) {
            next[kompetensiEditIdx] = entry;
        } else {
            next.push(entry);
        }

        programForm.setData('poin_kompetensi', next);
        resetKompetensiDraft();
    };

    const moveKompetensi = (idx, dir) => {
        const targetIdx = idx + dir;
        const list = [...programForm.data.poin_kompetensi];
        if (targetIdx < 0 || targetIdx >= list.length) {
            return;
        }
        const [moved] = list.splice(idx, 1);
        list.splice(targetIdx, 0, moved);
        programForm.setData('poin_kompetensi', list);
    };

    const removeKompetensi = (idx) => {
        programForm.setData(
            'poin_kompetensi',
            programForm.data.poin_kompetensi.filter((_, i) => i !== idx)
        );
    };

    const validateAndSetPhoto = (file, inputEl = null) => {
        if (!file) {
            return;
        }
        const isAllowedType = file.type
            ? ALLOWED_IMAGE_TYPES.includes(file.type)
            : /\.(jpe?g|png|webp)$/i.test(file.name);
        if (!isAllowedType) {
            setPhotoClientError('Format foto harus JPG, PNG, atau WebP.');
            if (inputEl) {
                inputEl.value = '';
            }
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setPhotoClientError('Ukuran foto maksimal 3 MB.');
            if (inputEl) {
                inputEl.value = '';
            }
            return;
        }
        setPhotoClientError('');
        programForm.setData('foto_jurusan', file);
    };

    const handleSubmitProgram = (e) => {
        e.preventDefault();
        const url = editingProgram
            ? `/admin/program-keahlian/${editingProgram.id}`
            : '/admin/program-keahlian';

        programForm.post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeDrawer(),
        });
    };

    const confirmDeleteProgram = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/program-keahlian/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title={title || 'Program Keahlian'}
            subtitle="Kelola informasi kompetensi keahlian, poin keahlian siswa, dan prospek karier untuk halaman publik."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-stroke-card p-1 bg-surface-secondary">
                        <button
                            type="button"
                            onClick={() => setPageMode('edit')}
                            className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs sm:text-sm rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                pageMode === 'edit'
                                    ? 'bg-surface-primary border border-brand-200 shadow-xs text-brand-600 font-semibold'
                                    : 'text-content-secondary hover:text-content-primary font-medium'
                            }`}
                        >
                            <IconPencil size={15} className={pageMode === 'edit' ? 'text-brand-500' : 'text-content-warning'} />
                            <span>Mode Edit</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setPageMode('preview')}
                            className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs sm:text-sm rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                pageMode === 'preview'
                                    ? 'bg-surface-primary border border-brand-200 shadow-xs text-brand-600 font-semibold'
                                    : 'text-content-secondary hover:text-content-primary font-medium'
                            }`}
                        >
                            <IconEye size={15} className="text-brand-500" />
                            <span>Pratinjau Publik</span>
                        </button>
                    </div>

                    {pageMode === 'edit' && (
                        <CmsButton
                            hierarchy="primary"
                            size="md"
                            prefixIcon={<IconPlus size={16} />}
                            onClick={openCreateDrawer}
                        >
                            Tambah Program
                        </CmsButton>
                    )}
                </div>
            }
        >
            {pageMode === 'edit' ? (
                <div className="space-y-5 text-content-primary">
                    <HeaderSectionCard
                        theme="hifi"
                        title="Header Halaman Publik (Program Keahlian)"
                        description="Judul utama dan pengantar singkat yang tampil di atas daftar program keahlian."
                        header={header}
                        submitUrl="/admin/program-keahlian/header"
                        judulPlaceholder="Masukkan judul header halaman program keahlian..."
                    />

                    {/* CARD 2: Daftar Program Keahlian */}
                    <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-bold text-content-primary">
                                        Daftar Program Keahlian
                                    </h2>
                                    <span className="text-xs px-2.5 py-0.5 rounded-full border border-brand-200 bg-brand-50 text-brand-600 font-medium">
                                        {programs.length} program
                                    </span>
                                </div>
                                <p className="text-xs text-content-secondary mt-0.5">
                                    Klik nama atau tombol edit untuk mengelola deskripsi jurusan, foto, poin kompetensi, dan prospek karier.
                                </p>
                            </div>
                        </div>

                        {programs.length === 0 ? (
                            <div className="p-10 text-center flex flex-col items-center space-y-2.5">
                                <IconBook size={32} className="mx-auto text-content-disabled mb-1" />
                                <p className="text-base font-semibold text-content-primary">
                                    Belum ada program keahlian
                                </p>
                                <p className="text-sm text-content-secondary max-w-md leading-relaxed">
                                    Tambahkan program keahlian sekolah beserta poin kompetensi dan prospek kariernya.
                                </p>
                                <div className="pt-1">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="sm"
                                        prefixIcon={<IconPlus size={14} />}
                                        onClick={openCreateDrawer}
                                    >
                                        Tambah Program Pertama
                                    </CmsButton>
                                </div>
                            </div>
                        ) : (
                            <div className="divide-y divide-stroke-card">
                                {programs.map((prog) => {
                                    const poinList = Array.isArray(prog.poin_kompetensi) ? prog.poin_kompetensi : [];
                                    return (
                                        <div
                                            key={prog.id}
                                            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface-secondary/60 transition-colors"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setPreviewTarget(prog)}
                                                className="flex items-start gap-4 text-left min-w-0 flex-1 group focus:outline-none"
                                            >
                                                <ProgramThumbnail src={prog.foto_jurusan} alt={prog.nama_program_keahlian} />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-xs font-bold text-brand-600">
                                                            #{prog.urutan_tampil}
                                                        </span>
                                                        <h3 className="text-base font-bold text-content-primary truncate group-hover:text-brand-600">
                                                            {prog.nama_program_keahlian}
                                                        </h3>
                                                        <span className="text-xs px-2.5 py-0.5 rounded-full border border-stroke-card bg-surface-secondary text-content-secondary font-medium">
                                                            {poinList.length} poin kompetensi
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-content-secondary line-clamp-2 mt-1 leading-relaxed">
                                                        {prog.deskripsi_jurusan}
                                                    </p>
                                                </div>
                                            </button>

                                            <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="brand"
                                                    size="icon-sm"
                                                    onClick={() => setPreviewTarget(prog)}
                                                    title="Pratinjau program"
                                                    aria-label={`Pratinjau ${prog.nama_program_keahlian}`}
                                                    prefixIcon={<IconEye size={16} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="warning"
                                                    size="icon-sm"
                                                    onClick={() => openEditDrawer(prog)}
                                                    title="Edit program"
                                                    aria-label={`Edit ${prog.nama_program_keahlian}`}
                                                    prefixIcon={<IconEdit size={16} />}
                                                />
                                                <CmsButton
                                                    hierarchy="tertiary"
                                                    tone="danger"
                                                    size="icon-sm"
                                                    onClick={() => setDeleteTarget(prog)}
                                                    title="Hapus program"
                                                    aria-label={`Hapus ${prog.nama_program_keahlian}`}
                                                    prefixIcon={<IconTrash size={16} />}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </div>
            ) : (
                /* MODE PRATINJAU PUBLIK (HI-FI) */
                <div className="space-y-4 text-content-primary">
                    <div className="bg-surface-primary border border-stroke-card rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-admin-card">
                        <div className="flex items-center gap-2 text-xs">
                            <span className="w-2 h-2 rounded-full bg-brand-500" />
                            <span className="font-semibold text-content-primary">Simulasi Halaman Publik Program Keahlian</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="inline-flex rounded-lg border border-stroke-card p-0.5 bg-surface-secondary">
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice('desktop')}
                                    className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md transition ${
                                        previewDevice === 'desktop'
                                            ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                            : 'text-content-secondary hover:text-content-primary font-medium'
                                    }`}
                                >
                                    <IconDeviceDesktop size={14} className={previewDevice === 'desktop' ? 'text-brand-500' : ''} />
                                    <span>Desktop</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPreviewDevice('mobile')}
                                    className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded-md transition ${
                                        previewDevice === 'mobile'
                                            ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                            : 'text-content-secondary hover:text-content-primary font-medium'
                                    }`}
                                >
                                    <IconDeviceMobile size={14} className={previewDevice === 'mobile' ? 'text-brand-500' : ''} />
                                    <span>Mobile</span>
                                </button>
                            </div>

                            <CmsButton hierarchy="secondary" size="sm" onClick={() => setPageMode('edit')}>
                                ← Kembali Edit
                            </CmsButton>
                        </div>
                    </div>

                    <div className="bg-surface-secondary border border-stroke-card rounded-xl p-3 sm:p-6 flex justify-center">
                        <div className={`w-full bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden ${previewDevice === 'mobile' ? 'max-w-[390px]' : ''}`}>
                            <div className="px-5 sm:px-10 py-8 space-y-8">
                                <div className="max-w-2xl mx-auto text-center space-y-2.5">
                                    <h2 className="text-xl sm:text-2xl font-bold text-content-primary">
                                        {header?.judul_header || 'Program Keahlian'}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-content-secondary leading-relaxed">
                                        {header?.subjudul_header || 'Subjudul pengantar program keahlian belum diisi.'}
                                    </p>
                                </div>

                                {programs.length === 0 ? (
                                    <p className="text-center text-sm text-content-tertiary py-8">Belum ada program keahlian.</p>
                                ) : (
                                    <div className="space-y-8">
                                        {programs.map((prog) => {
                                            const poinList = Array.isArray(prog.poin_kompetensi) ? prog.poin_kompetensi : [];
                                            return (
                                                <div key={prog.id} className="border border-stroke-card rounded-xl p-5 sm:p-6 space-y-6">
                                                    <div className={`grid gap-6 items-start ${previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'}`}>
                                                        <div className={previewDevice === 'mobile' ? '' : 'md:col-span-5'}>
                                                            <ProgramThumbnail
                                                                src={prog.foto_jurusan}
                                                                alt={prog.nama_program_keahlian}
                                                                className="w-full aspect-video rounded-lg"
                                                            />
                                                        </div>
                                                        <div className={`${previewDevice === 'mobile' ? '' : 'md:col-span-7'} space-y-3`}>
                                                            <h3 className="text-lg sm:text-xl font-bold text-content-primary">
                                                                {prog.nama_program_keahlian}
                                                            </h3>
                                                            <p className="text-xs sm:text-sm text-content-secondary leading-relaxed whitespace-pre-line">
                                                                {prog.deskripsi_jurusan}
                                                            </p>
                                                            <div className="pt-1">
                                                                <p className="text-xs font-bold text-content-primary mb-1">Prospek Karier:</p>
                                                                <p className="text-xs sm:text-sm text-content-secondary leading-relaxed whitespace-pre-line">
                                                                    {prog.prospek_karier}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {poinList.length > 0 && (
                                                        <div className={`grid gap-3 pt-4 border-t border-stroke-card ${previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
                                                            {poinList.map((poin, idx) => (
                                                                <div key={idx} className="p-3.5 rounded-lg border border-stroke-card bg-surface-secondary space-y-1.5">
                                                                    <div className="w-8 h-8 rounded-md border border-brand-200 bg-brand-50 flex items-center justify-center text-brand-600">
                                                                        {renderKompetensiIcon(poin.pilihan_icon, 16)}
                                                                    </div>
                                                                    <div className="text-sm font-bold text-content-primary">{poin.judul}</div>
                                                                    {poin.deskripsi && (
                                                                        <p className="text-xs text-content-secondary leading-relaxed">{poin.deskripsi}</p>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Slide-Over Drawer: Tambah / Edit Program Keahlian */}
            {drawerOpen && createPortal(
                <div className="fixed inset-0 z-[60]">
                    <div
                        className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1.5px] transition-opacity"
                        onClick={() => !programForm.processing && closeDrawer()}
                    />
                    <aside
                        className="fixed top-0 right-0 bottom-0 z-[70] w-full max-w-2xl bg-surface-primary border-l border-stroke-card shadow-2xl flex flex-col"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="drawer-program-title"
                    >
                        <div className="px-5 py-4 border-b border-stroke-card flex items-center justify-between shrink-0">
                            <div>
                                <h3 id="drawer-program-title" className="text-base sm:text-lg font-bold text-content-primary">
                                    {editingProgram ? 'Edit Program Keahlian' : 'Tambah Program Keahlian'}
                                </h3>
                                <p className="text-xs text-content-secondary mt-0.5">
                                    Lengkapi profil jurusan, foto, prospek karier, dan daftar poin kompetensi.
                                </p>
                            </div>
                            <CmsButton
                                hierarchy="tertiary"
                                size="icon-sm"
                                onClick={closeDrawer}
                                disabled={programForm.processing}
                                aria-label="Tutup panel"
                                prefixIcon={<IconX size={16} />}
                            />
                        </div>

                        <form onSubmit={handleSubmitProgram} noValidate className="flex-1 flex flex-col min-h-0">
                            <div className="p-5 space-y-5 overflow-y-auto flex-1 text-content-primary">
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                    <div className="sm:col-span-9">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="nama_program_keahlian" className="block text-sm font-medium text-content-primary">
                                                Nama Program Keahlian <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {programForm.data.nama_program_keahlian.length}/200
                                            </span>
                                        </div>
                                        <input
                                            id="nama_program_keahlian"
                                            type="text"
                                            maxLength={200}
                                            value={programForm.data.nama_program_keahlian}
                                            onChange={(e) => programForm.setData('nama_program_keahlian', e.target.value)}
                                            placeholder="Masukkan nama program keahlian..."
                                            className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                                                programForm.errors.nama_program_keahlian
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {programForm.errors.nama_program_keahlian && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {programForm.errors.nama_program_keahlian}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-3">
                                        <label htmlFor="urutan_tampil" className="block text-sm font-medium text-content-primary mb-1.5">
                                            Urutan Tampil
                                        </label>
                                        <input
                                            id="urutan_tampil"
                                            type="number"
                                            min={0}
                                            max={100000}
                                            value={programForm.data.urutan_tampil}
                                            onChange={(e) => programForm.setData('urutan_tampil', e.target.value)}
                                            className="w-full h-10 px-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-sm font-medium text-content-primary mb-1.5">
                                        Foto Jurusan {!editingProgram && <span className="text-content-negative">*</span>}
                                    </span>
                                    <div
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDraggingPhoto(true);
                                        }}
                                        onDragLeave={() => setIsDraggingPhoto(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDraggingPhoto(false);
                                            validateAndSetPhoto(e.dataTransfer?.files?.[0]);
                                        }}
                                        className={`p-5 rounded-xl border border-dashed flex flex-col justify-center items-center text-center transition-colors ${
                                            isDraggingPhoto ? 'border-brand-500 bg-brand-50/50' : 'border-stroke-input bg-surface-secondary/40 hover:bg-surface-secondary/70'
                                        }`}
                                    >
                                        {previewUrl ? (
                                            <div className="w-full space-y-3">
                                                <div className="w-full max-w-sm mx-auto aspect-video rounded-md border border-stroke-card bg-surface-primary overflow-hidden shadow-xs">
                                                    <img
                                                        src={previewUrl}
                                                        alt="Pratinjau foto jurusan"
                                                        className="w-full h-full object-cover"
                                                        onError={() => setPreviewUrl('')}
                                                    />
                                                </div>
                                                <div className="flex flex-wrap justify-center gap-2">
                                                    <CmsButton
                                                        hierarchy="secondary"
                                                        size="sm"
                                                        prefixIcon={<IconUpload size={14} />}
                                                        onClick={() => fileInputRef.current?.click()}
                                                    >
                                                        Ganti File
                                                    </CmsButton>
                                                    {programForm.data.foto_jurusan && (
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            size="sm"
                                                            onClick={() => {
                                                                setPhotoClientError('');
                                                                if (fileInputRef.current) {
                                                                    fileInputRef.current.value = '';
                                                                }
                                                                programForm.setData('foto_jurusan', null);
                                                            }}
                                                        >
                                                            Batal Ganti
                                                        </CmsButton>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="w-full max-w-xs space-y-3">
                                                <div className="w-10 h-10 mx-auto rounded-lg bg-surface-primary border border-stroke-card flex items-center justify-center text-brand-600 shadow-xs">
                                                    <IconUpload size={18} stroke={1.8} />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-sm font-bold text-content-primary">Unggah File</p>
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
                                                    Pilih File
                                                </CmsButton>
                                            </div>
                                        )}

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={(e) => validateAndSetPhoto(e.target.files?.[0], e.target)}
                                            className="hidden"
                                        />
                                        <p className="mt-3 text-xs text-content-tertiary">JPG, PNG, WebP · Maks. 3 MB</p>
                                    </div>
                                    {(photoClientError || programForm.errors.foto_jurusan) && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {photoClientError || programForm.errors.foto_jurusan}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="deskripsi_jurusan" className="block text-sm font-medium text-content-primary">
                                            Deskripsi Jurusan <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {programForm.data.deskripsi_jurusan.length} karakter
                                        </span>
                                    </div>
                                    <textarea
                                        id="deskripsi_jurusan"
                                        rows={4}
                                        maxLength={20000}
                                        value={programForm.data.deskripsi_jurusan}
                                        onChange={(e) => programForm.setData('deskripsi_jurusan', e.target.value)}
                                        placeholder="Jelaskan fokus pembelajaran, fasilitas praktik, dan keunggulan program keahlian..."
                                        className={`w-full p-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                                            programForm.errors.deskripsi_jurusan
                                                ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                        }`}
                                    />
                                    {programForm.errors.deskripsi_jurusan && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {programForm.errors.deskripsi_jurusan}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label htmlFor="prospek_karier" className="block text-sm font-medium text-content-primary">
                                            Prospek Karier Lulusan <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {programForm.data.prospek_karier.length} karakter
                                        </span>
                                    </div>
                                    <textarea
                                        id="prospek_karier"
                                        rows={3}
                                        maxLength={20000}
                                        value={programForm.data.prospek_karier}
                                        onChange={(e) => programForm.setData('prospek_karier', e.target.value)}
                                        placeholder="Jelaskan peluang kerja dan jalur karier setelah lulus..."
                                        className={`w-full p-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                                            programForm.errors.prospek_karier
                                                ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                        }`}
                                    />
                                    {programForm.errors.prospek_karier && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {programForm.errors.prospek_karier}
                                        </p>
                                    )}
                                </div>

                                {/* Builder Poin Kompetensi */}
                                <div className="border border-stroke-card rounded-xl overflow-hidden shadow-xs">
                                    <div className="px-4 py-3 border-b border-stroke-card flex items-center justify-between gap-2 bg-surface-primary">
                                        <div>
                                            <h4 className="text-sm font-bold text-content-primary">
                                                Poin Kompetensi ({programForm.data.poin_kompetensi.length}/{MAX_KOMPETENSI})
                                            </h4>
                                            <p className="text-xs text-content-secondary">
                                                Atur kompetensi utama siswa beserta ikonnya.
                                            </p>
                                        </div>
                                        <CmsButton
                                            hierarchy="secondary"
                                            size="sm"
                                            prefixIcon={<IconPlus size={14} />}
                                            disabled={programForm.data.poin_kompetensi.length >= MAX_KOMPETENSI}
                                            onClick={openAddKompetensi}
                                        >
                                            Tambah Poin
                                        </CmsButton>
                                    </div>

                                    {kompetensiDraftOpen && (
                                        <div className="p-4 border-b border-stroke-card bg-surface-secondary/70 space-y-3">
                                            <p className="text-xs font-bold text-content-primary">
                                                {kompetensiEditIdx !== null ? 'Edit Poin Kompetensi' : 'Tambah Poin Kompetensi Baru'}
                                            </p>
                                            <div>
                                                <span className="block text-xs font-medium text-content-secondary mb-1.5">
                                                    Pilih Ikon
                                                </span>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {ICON_OPTIONS.map((opt) => {
                                                        const IconComp = opt.Icon;
                                                        const selected = kompetensiDraft.pilihan_icon === opt.value;
                                                        return (
                                                            <button
                                                                key={opt.value}
                                                                type="button"
                                                                onClick={() => setKompetensiDraft((p) => ({ ...p, pilihan_icon: opt.value }))}
                                                                title={opt.label}
                                                                className={`h-8 px-2.5 rounded-md border text-xs inline-flex items-center gap-1.5 transition ${
                                                                    selected
                                                                        ? 'border-brand-500 bg-brand-500 text-white font-semibold shadow-xs'
                                                                        : 'border-stroke-input bg-surface-primary text-content-secondary hover:bg-surface-secondary hover:text-content-primary'
                                                                }`}
                                                            >
                                                                <IconComp size={14} />
                                                                <span>{opt.value}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                            <input
                                                type="text"
                                                maxLength={120}
                                                value={kompetensiDraft.judul}
                                                onChange={(e) => {
                                                    setKompetensiError('');
                                                    setKompetensiDraft((p) => ({ ...p, judul: e.target.value }));
                                                }}
                                                placeholder="Judul poin kompetensi..."
                                                className="w-full h-9 px-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary shadow-xs focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                            />
                                            <textarea
                                                rows={2}
                                                maxLength={500}
                                                value={kompetensiDraft.deskripsi}
                                                onChange={(e) => setKompetensiDraft((p) => ({ ...p, deskripsi: e.target.value }))}
                                                placeholder="Deskripsi singkat kompetensi (opsional)..."
                                                className="w-full p-2.5 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary shadow-xs focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                            />
                                            {kompetensiError && (
                                                <p className="text-xs font-medium text-content-negative">
                                                    {kompetensiError}
                                                </p>
                                            )}
                                            <div className="flex items-center justify-end gap-2">
                                                <CmsButton hierarchy="tertiary" size="sm" onClick={resetKompetensiDraft}>
                                                    Batal
                                                </CmsButton>
                                                <CmsButton hierarchy="primary" size="sm" onClick={saveKompetensiDraft}>
                                                    Simpan Poin
                                                </CmsButton>
                                            </div>
                                        </div>
                                    )}

                                    {programForm.data.poin_kompetensi.length === 0 ? (
                                        <p className="p-5 text-center text-xs text-content-tertiary">
                                            Belum ada poin kompetensi ditambahkan.
                                        </p>
                                    ) : (
                                        <div className="divide-y divide-stroke-card">
                                            {programForm.data.poin_kompetensi.map((poin, idx) => (
                                                <div key={idx} className="px-4 py-3 flex items-start justify-between gap-3 bg-surface-primary">
                                                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                                        <div className="w-8 h-8 rounded-md border border-brand-200 bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
                                                            {renderKompetensiIcon(poin.pilihan_icon, 15)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold text-content-primary truncate">{poin.judul}</p>
                                                            {poin.deskripsi && (
                                                                <p className="text-xs text-content-secondary line-clamp-2 mt-0.5">{poin.deskripsi}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            size="icon-sm"
                                                            disabled={idx === 0}
                                                            onClick={() => moveKompetensi(idx, -1)}
                                                            title="Pindah ke atas"
                                                            prefixIcon={<IconArrowUp size={14} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            size="icon-sm"
                                                            disabled={idx === programForm.data.poin_kompetensi.length - 1}
                                                            onClick={() => moveKompetensi(idx, 1)}
                                                            title="Pindah ke bawah"
                                                            prefixIcon={<IconArrowDown size={14} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="warning"
                                                            size="icon-sm"
                                                            onClick={() => openEditKompetensi(idx)}
                                                            title="Edit poin"
                                                            prefixIcon={<IconEdit size={14} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="danger"
                                                            size="icon-sm"
                                                            onClick={() => removeKompetensi(idx)}
                                                            title="Hapus poin"
                                                            prefixIcon={<IconTrash size={14} />}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-secondary flex items-center justify-end gap-2 shrink-0">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={closeDrawer}
                                    disabled={programForm.processing}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    type="submit"
                                    hierarchy="primary"
                                    size="md"
                                    loading={programForm.processing}
                                >
                                    {programForm.processing
                                        ? 'Menyimpan...'
                                        : editingProgram
                                          ? 'Simpan Perubahan'
                                          : 'Tambah Program'}
                                </CmsButton>
                            </div>
                        </form>
                    </aside>
                </div>,
                document.body
            )}

            {/* Modal Pratinjau Program Keahlian */}
            {previewTarget && createPortal(
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                    onClick={() => setPreviewTarget(null)}
                >
                    <div
                        className="w-full max-w-xl bg-surface-primary border border-stroke-card rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <div className="px-5 py-3.5 border-b border-stroke-card flex items-center justify-between shrink-0">
                            <h3 className="text-base sm:text-lg font-bold text-content-primary">Pratinjau Program Keahlian</h3>
                            <CmsButton
                                hierarchy="tertiary"
                                size="icon-sm"
                                onClick={() => setPreviewTarget(null)}
                                aria-label="Tutup pratinjau"
                                prefixIcon={<IconX size={16} />}
                            />
                        </div>
                        <div className="p-5 space-y-4 overflow-y-auto text-content-primary">
                            <ProgramThumbnail src={previewTarget.foto_jurusan} alt={previewTarget.nama_program_keahlian} className="w-full aspect-video rounded-lg" />
                            <div>
                                <span className="text-xs font-semibold text-brand-600">Urutan #{previewTarget.urutan_tampil}</span>
                                <h4 className="text-base sm:text-lg font-bold text-content-primary mt-0.5">{previewTarget.nama_program_keahlian}</h4>
                                <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-line mt-2">{previewTarget.deskripsi_jurusan}</p>
                            </div>
                            <div className="pt-2 border-t border-stroke-card">
                                <p className="text-xs font-bold text-content-primary mb-1">Prospek Karier</p>
                                <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-line">{previewTarget.prospek_karier}</p>
                            </div>
                        </div>
                        <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-secondary flex items-center justify-end gap-2 shrink-0">
                            <CmsButton hierarchy="secondary" size="sm" onClick={() => setPreviewTarget(null)}>
                                Tutup
                            </CmsButton>
                            <CmsButton
                                hierarchy="primary"
                                size="sm"
                                prefixIcon={<IconEdit size={14} />}
                                onClick={() => {
                                    const target = previewTarget;
                                    setPreviewTarget(null);
                                    openEditDrawer(target);
                                }}
                            >
                                Edit Program
                            </CmsButton>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Modal Konfirmasi Hapus Program Keahlian */}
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
                            <h3 className="text-base font-bold text-content-primary">Hapus Program Keahlian?</h3>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-sm text-content-secondary leading-relaxed">
                                Program <span className="font-semibold text-content-primary">"{deleteTarget.nama_program_keahlian}"</span> beserta fotonya akan dihapus permanen.
                            </p>
                            <div className="pt-3 border-t border-stroke-card flex items-center justify-end gap-2">
                                <CmsButton hierarchy="secondary" size="sm" disabled={deleting} onClick={() => setDeleteTarget(null)}>
                                    Batal
                                </CmsButton>
                                <CmsButton hierarchy="primary" tone="danger" size="sm" loading={deleting} onClick={confirmDeleteProgram}>
                                    {deleting ? 'Menghapus...' : 'Hapus Program'}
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
