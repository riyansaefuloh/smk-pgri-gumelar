import React, { useEffect, useRef, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
    IconArrowLeft,
    IconBlockquote,
    IconBold,
    IconH2,
    IconH3,
    IconItalic,
    IconList,
    IconListNumbers,
    IconUpload,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import EmptyState from '@/Components/EmptyState';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

function ToolbarBtn({ active, onClick, title, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition text-xs ${
                active
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'text-content-secondary hover:bg-surface-secondary hover:text-content-primary'
            }`}
        >
            {children}
        </button>
    );
}

/**
 * Halaman Tulis / Edit Berita (2 Kolom + TipTap Rich Text Editor) — Versi Lo-Fi Monokrom
 */
export default function BeritaForm({ title, berita = null, kategoris = [] }) {
    const isEditing = Boolean(berita);
    const fileInputRef = useRef(null);
    const [photoClientError, setPhotoClientError] = useState('');
    const [previewUrl, setPreviewUrl] = useState(berita?.gambar_sampul_berita || '');
    const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

    // Inline Quick-Add Kategori
    const [quickKatOpen, setQuickKatOpen] = useState(false);
    const [pendingKatName, setPendingKatName] = useState('');
    const quickKatForm = useForm({ nama_kategori: '' });

    const now = new Date();
    const todayStr = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
    ].join('-');

    const form = useForm({
        _method: isEditing ? 'put' : 'post',
        kategori_berita_id: berita?.kategori_berita_id
            ? String(berita.kategori_berita_id)
            : kategoris[0]?.id
              ? String(kategoris[0].id)
              : '',
        judul_berita: berita?.judul_berita || '',
        isi_konten_berita: berita?.isi_konten_berita || '',
        tanggal_publikasi: berita?.tanggal_publikasi
            ? String(berita.tanggal_publikasi).slice(0, 10)
            : todayStr,
        status_publikasi: berita ? Boolean(berita.status_publikasi) : true,
        gambar_sampul_berita: null,
    });

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
            }),
        ],
        content: berita?.isi_konten_berita || '',
        shouldRerenderOnTransaction: true,
        editorProps: {
            attributes: {
                class: 'cms-rich-text min-h-[300px] p-4 text-sm text-neutral-900 leading-relaxed focus:outline-none',
            },
        },
        onUpdate: ({ editor: ed }) => {
            form.setData('isi_konten_berita', ed.getHTML());
        },
    });

    useEffect(() => {
        if (!pendingKatName) {
            return;
        }
        const match = kategoris.find(
            (kat) => kat.nama_kategori.toLowerCase() === pendingKatName.toLowerCase()
        );
        if (match) {
            form.setData('kategori_berita_id', String(match.id));
            setPendingKatName('');
        }
    }, [kategoris, pendingKatName]);

    useEffect(() => {
        if (!form.data.gambar_sampul_berita) {
            setPreviewUrl(berita?.gambar_sampul_berita || '');
            return undefined;
        }
        const objUrl = URL.createObjectURL(form.data.gambar_sampul_berita);
        setPreviewUrl(objUrl);
        return () => URL.revokeObjectURL(objUrl);
    }, [form.data.gambar_sampul_berita, berita?.gambar_sampul_berita]);

    const validateAndSetPhoto = (file, inputEl = null) => {
        if (!file) {
            return;
        }
        const isAllowedType = file.type
            ? ALLOWED_IMAGE_TYPES.includes(file.type)
            : /\.(jpe?g|png|webp)$/i.test(file.name);
        if (!isAllowedType) {
            setPhotoClientError('Format gambar sampul harus JPG, PNG, atau WebP.');
            if (inputEl) {
                inputEl.value = '';
            }
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setPhotoClientError('Ukuran gambar sampul maksimal 3 MB.');
            if (inputEl) {
                inputEl.value = '';
            }
            return;
        }
        setPhotoClientError('');
        form.setData('gambar_sampul_berita', file);
    };

    const handleQuickAddKategori = (e) => {
        e.preventDefault();
        const trimmed = quickKatForm.data.nama_kategori.trim();
        setPendingKatName(trimmed);
        quickKatForm.post('/admin/berita/kategori', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                quickKatForm.reset('nama_kategori');
                setQuickKatOpen(false);
            },
            onError: () => setPendingKatName(''),
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEditing ? `/admin/berita/${berita.id}` : '/admin/berita';
        form.post(url, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout
            title={title || (isEditing ? 'Edit Berita' : 'Tulis Berita Baru')}
            subtitle="Susun artikel berita atau pengumuman resmi sekolah sebelum diterbitkan."
            headerActions={
                <Link href="/admin/berita">
                    <CmsButton hierarchy="secondary" size="md" prefixIcon={<IconArrowLeft size={16} />}>
                        Kembali ke Daftar
                    </CmsButton>
                </Link>
            }
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5 text-content-primary">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Kolom Kiri (8 col): Judul & Editor TipTap */}
                    <section className="lg:col-span-8 bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-stroke-card">
                            <h2 className="text-base font-bold text-content-primary">Konten Artikel</h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Tulis judul yang jelas dan susun isi berita dengan format paragraf rapi.
                            </p>
                        </div>

                        <div className="p-5 space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="judul_berita" className="block text-sm font-medium text-content-primary">
                                        Judul Berita <span className="text-content-negative">*</span>
                                    </label>
                                    <span className="text-xs text-content-tertiary">
                                        {form.data.judul_berita.length}/200
                                    </span>
                                </div>
                                <input
                                    id="judul_berita"
                                    type="text"
                                    maxLength={200}
                                    value={form.data.judul_berita}
                                    onChange={(e) => form.setData('judul_berita', e.target.value)}
                                    placeholder="Masukkan judul berita atau pengumuman..."
                                    className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                                        form.errors.judul_berita
                                            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                    }`}
                                />
                                {form.errors.judul_berita && (
                                    <p className="mt-1 text-xs font-medium text-content-negative">
                                        {form.errors.judul_berita}
                                    </p>
                                )}
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-content-primary mb-1.5">
                                    Isi Konten Berita <span className="text-content-negative">*</span>
                                </span>
                                <div className="border border-stroke-input rounded-xl overflow-hidden bg-surface-primary shadow-xs">
                                    <div className="px-2.5 py-2 border-b border-stroke-card bg-surface-secondary flex flex-wrap items-center gap-1">
                                        <ToolbarBtn
                                            title="Tebal"
                                            active={editor?.isActive('bold')}
                                            onClick={() => editor?.chain().focus().toggleBold().run()}
                                        >
                                            <IconBold size={15} />
                                        </ToolbarBtn>
                                        <ToolbarBtn
                                            title="Miring"
                                            active={editor?.isActive('italic')}
                                            onClick={() => editor?.chain().focus().toggleItalic().run()}
                                        >
                                            <IconItalic size={15} />
                                        </ToolbarBtn>
                                        <div className="w-px h-5 bg-stroke-card mx-1" />
                                        <ToolbarBtn
                                            title="Subjudul H2"
                                            active={editor?.isActive('heading', { level: 2 })}
                                            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                                        >
                                            <IconH2 size={15} />
                                        </ToolbarBtn>
                                        <ToolbarBtn
                                            title="Subjudul H3"
                                            active={editor?.isActive('heading', { level: 3 })}
                                            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                                        >
                                            <IconH3 size={15} />
                                        </ToolbarBtn>
                                        <div className="w-px h-5 bg-stroke-card mx-1" />
                                        <ToolbarBtn
                                            title="Daftar Poin"
                                            active={editor?.isActive('bulletList')}
                                            onClick={() => editor?.chain().focus().toggleBulletList().run()}
                                        >
                                            <IconList size={15} />
                                        </ToolbarBtn>
                                        <ToolbarBtn
                                            title="Daftar Bernomor"
                                            active={editor?.isActive('orderedList')}
                                            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                                        >
                                            <IconListNumbers size={15} />
                                        </ToolbarBtn>
                                        <ToolbarBtn
                                            title="Kutipan"
                                            active={editor?.isActive('blockquote')}
                                            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                                        >
                                            <IconBlockquote size={15} />
                                        </ToolbarBtn>
                                    </div>

                                    <EditorContent editor={editor} />
                                </div>
                                {form.errors.isi_konten_berita && (
                                    <p className="mt-1 text-xs font-medium text-content-negative">
                                        {form.errors.isi_konten_berita}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Kolom Kanan (4 col): Metadata & Sampul */}
                    <section className="lg:col-span-4 bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-stroke-card">
                            <h2 className="text-base font-bold text-content-primary">Pengaturan &amp; Sampul</h2>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Tentukan kategori, tanggal terbit, dan gambar sampul.
                            </p>
                        </div>

                        <div className="p-5 space-y-4">
                            {kategoris.length === 0 && !quickKatOpen && (
                                <EmptyState
                                    compact
                                    title="Belum Ada Kategori Berita"
                                    description="Tambahkan kategori terlebih dahulu agar artikel berita dapat disimpan dan dikelompokkan."
                                    actionText="Buat Kategori Pertama"
                                    actionVariant="outline"
                                    onAction={() => {
                                        quickKatForm.clearErrors();
                                        setQuickKatOpen(true);
                                    }}
                                    className="rounded-xl border border-warning-500/30 bg-warning-100/50"
                                />
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="kategori_berita_id" className="block text-sm font-medium text-content-primary">
                                        Kategori Berita <span className="text-content-negative">*</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            quickKatForm.clearErrors();
                                            setQuickKatOpen((p) => !p);
                                        }}
                                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 underline"
                                    >
                                        {quickKatOpen ? 'Tutup' : '+ Kategori baru'}
                                    </button>
                                </div>
                                <select
                                    id="kategori_berita_id"
                                    value={form.data.kategori_berita_id}
                                    disabled={kategoris.length === 0}
                                    onChange={(e) => form.setData('kategori_berita_id', e.target.value)}
                                    className="w-full h-10 px-3 text-sm rounded-md border border-stroke-input bg-surface-primary text-content-primary disabled:bg-surface-secondary shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                >
                                    <option value="">Pilih kategori...</option>
                                    {kategoris.map((kat) => (
                                        <option key={kat.id} value={String(kat.id)}>
                                            {kat.nama_kategori}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.kategori_berita_id && (
                                    <p className="mt-1 text-xs font-medium text-content-negative">
                                        {form.errors.kategori_berita_id}
                                    </p>
                                )}
                            </div>

                            {quickKatOpen && (
                                <div className="p-3.5 rounded-xl border border-brand-200 bg-brand-50/60 space-y-2.5">
                                    <p className="text-xs font-semibold text-content-primary">Tambah Kategori Baru</p>
                                    <input
                                        type="text"
                                        maxLength={100}
                                        value={quickKatForm.data.nama_kategori}
                                        onChange={(e) => quickKatForm.setData('nama_kategori', e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleQuickAddKategori(e);
                                            }
                                        }}
                                        placeholder="Masukkan nama kategori..."
                                        className="w-full h-8 px-2.5 text-xs rounded-md border border-stroke-input bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                    />
                                    {quickKatForm.errors.nama_kategori && (
                                        <p className="text-xs font-medium text-content-negative">
                                            {quickKatForm.errors.nama_kategori}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-end gap-2 pt-0.5">
                                        <CmsButton
                                            type="button"
                                            hierarchy="tertiary"
                                            size="sm"
                                            disabled={quickKatForm.processing}
                                            onClick={() => {
                                                quickKatForm.clearErrors();
                                                setQuickKatOpen(false);
                                            }}
                                        >
                                            Batal
                                        </CmsButton>
                                        <CmsButton
                                            type="button"
                                            hierarchy="primary"
                                            size="sm"
                                            loading={quickKatForm.processing}
                                            onClick={handleQuickAddKategori}
                                        >
                                            Simpan
                                        </CmsButton>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label htmlFor="tanggal_publikasi" className="block text-sm font-medium text-content-primary mb-1.5">
                                    Tanggal Publikasi <span className="text-content-negative">*</span>
                                </label>
                                <input
                                    id="tanggal_publikasi"
                                    type="date"
                                    value={form.data.tanggal_publikasi}
                                    onChange={(e) => form.setData('tanggal_publikasi', e.target.value)}
                                    className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary shadow-xs transition focus:outline-none ${
                                        form.errors.tanggal_publikasi
                                            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                    }`}
                                />
                                {form.errors.tanggal_publikasi && (
                                    <p className="mt-1 text-xs font-medium text-content-negative">
                                        {form.errors.tanggal_publikasi}
                                    </p>
                                )}
                            </div>

                            <div>
                                <span className="block text-sm font-medium text-content-primary mb-1.5">
                                    Gambar Sampul {!isEditing && <span className="text-content-negative">*</span>}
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
                                    className={`p-4 rounded-xl border border-dashed flex flex-col items-center text-center transition-colors ${
                                        isDraggingPhoto ? 'border-brand-500 bg-brand-50/50' : 'border-stroke-input bg-surface-secondary/40 hover:bg-surface-secondary/70'
                                    }`}
                                >
                                    {previewUrl ? (
                                        <div className="w-full space-y-3">
                                            <div className="w-full aspect-video rounded-md border border-stroke-card bg-surface-primary overflow-hidden shadow-xs">
                                                <img
                                                    src={previewUrl}
                                                    alt="Pratinjau sampul berita"
                                                    className="w-full h-full object-cover"
                                                    onError={() => setPreviewUrl('')}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <CmsButton
                                                    hierarchy="secondary"
                                                    size="md"
                                                    prefixIcon={<IconUpload size={16} />}
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="w-full"
                                                >
                                                    Ganti File
                                                </CmsButton>
                                                {form.data.gambar_sampul_berita && (
                                                    <CmsButton
                                                        hierarchy="tertiary"
                                                        size="sm"
                                                        onClick={() => {
                                                            setPhotoClientError('');
                                                            if (fileInputRef.current) {
                                                                fileInputRef.current.value = '';
                                                            }
                                                            form.setData('gambar_sampul_berita', null);
                                                        }}
                                                        className="w-full"
                                                    >
                                                        Batal Ganti
                                                    </CmsButton>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full space-y-3">
                                            <div className="w-10 h-10 mx-auto rounded-lg bg-surface-primary border border-stroke-card flex items-center justify-center text-brand-600 shadow-xs">
                                                <IconUpload size={18} stroke={1.8} />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-bold text-content-primary">Unggah File</p>
                                                <p className="text-xs text-content-secondary">
                                                    Unggah atau seret dan lepas ke kotak ini.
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
                                {(photoClientError || form.errors.gambar_sampul_berita) && (
                                    <p className="mt-1 text-xs font-medium text-content-negative">
                                        {photoClientError || form.errors.gambar_sampul_berita}
                                    </p>
                                )}
                            </div>

                            <label htmlFor="berita_status_publikasi" className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                                <input
                                    id="berita_status_publikasi"
                                    type="checkbox"
                                    checked={Boolean(form.data.status_publikasi)}
                                    onChange={(e) => form.setData('status_publikasi', e.target.checked)}
                                    className="mt-1 h-4 w-4 rounded border-stroke-input text-brand-500 focus:ring-brand-500/20"
                                />
                                <span>
                                    <span className="block text-sm font-medium text-content-primary">
                                        Langsung tayangkan di halaman publik
                                    </span>
                                    <span className="block text-xs text-content-secondary">
                                        Nonaktifkan jika ingin disimpan sebagai draft internal.
                                    </span>
                                </span>
                            </label>
                        </div>

                        <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-secondary flex items-center justify-end gap-2">
                            <Link href="/admin/berita">
                                <CmsButton hierarchy="secondary" size="md" disabled={form.processing}>
                                    Batal
                                </CmsButton>
                            </Link>
                            <CmsButton
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={form.processing}
                                disabled={kategoris.length === 0}
                            >
                                {form.processing
                                    ? 'Menyimpan...'
                                    : isEditing
                                      ? 'Simpan Perubahan'
                                      : 'Simpan Berita'}
                            </CmsButton>
                        </div>
                    </section>
                </div>
            </form>
        </AdminLayout>
    );
}
