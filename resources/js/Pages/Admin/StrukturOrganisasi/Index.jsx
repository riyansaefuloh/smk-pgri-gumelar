import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    IconEye,
    IconPencil,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import PublicPagePreviewFrame from '@/Components/Admin/PublicPagePreviewFrame';
import ImageDropzoneField from '@/Components/Admin/ImageDropzoneField';
import TitleHighlightInput from '@/Components/Admin/TitleHighlightInput';
import StrukturContent from '@/Components/Public/StrukturContent';

function inputClass(hasError) {
    return `w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;
}

function textareaClass(hasError) {
    return `w-full p-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;
}

function UnsavedBadge() {
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
            <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
            <span>Perubahan belum disimpan</span>
        </span>
    );
}

/**
 * Halaman Pengelolaan Struktur Organisasi (CMS Profil Sekolah)
 * - Mode Switcher: Mode Edit <-> Pratinjau Publik (Desktop / Mobile)
 * - Form informasi pengantar dan unggah gambar bagan struktur organisasi
 */
export default function StrukturOrganisasiIndex({ title, struktur, header = null }) {
    const [pageMode, setPageMode] = useState('edit');
    const [previewDevice, setPreviewDevice] = useState('desktop');

    const form = useForm({
        _method: 'put',
        judul_halaman: struktur?.judul_halaman || '',
        subjudul_halaman: struktur?.subjudul_halaman || '',
        gambar_bagan_struktur: null,
    });

    const isDirty = useMemo(
        () =>
            form.data.judul_halaman !== (struktur?.judul_halaman || '') ||
            form.data.subjudul_halaman !== (struktur?.subjudul_halaman || '') ||
            Boolean(form.data.gambar_bagan_struktur),
        [form.data, struktur]
    );

    const [baganPreviewUrl, setBaganPreviewUrl] = useState(struktur?.gambar_bagan_struktur || '');
    useEffect(() => {
        if (!form.data.gambar_bagan_struktur) {
            setBaganPreviewUrl(struktur?.gambar_bagan_struktur || '');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(form.data.gambar_bagan_struktur);
        setBaganPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [form.data.gambar_bagan_struktur, struktur?.gambar_bagan_struktur]);

    const previewStruktur = useMemo(
        () => ({
            ...struktur,
            judul_halaman: form.data.judul_halaman,
            subjudul_halaman: form.data.subjudul_halaman,
            gambar_bagan_struktur: baganPreviewUrl,
        }),
        [struktur, form.data.judul_halaman, form.data.subjudul_halaman, baganPreviewUrl]
    );

    const previewHeader = useMemo(() => {
        if (!header) return null;
        return {
            ...header,
            judul_halaman: isDirty ? form.data.judul_halaman : header.judul_halaman,
            judul_header: isDirty ? form.data.judul_halaman : header.judul_header,
            sub_judul_halaman: isDirty ? form.data.subjudul_halaman : header.sub_judul_halaman,
            subjudul_header: isDirty ? form.data.subjudul_halaman : header.subjudul_header,
        };
    }, [header, isDirty, form.data.judul_halaman, form.data.subjudul_halaman]);

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/admin/struktur-organisasi', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const updated = page?.props?.struktur;
                form.setData({
                    _method: 'put',
                    judul_halaman: updated?.judul_halaman ?? form.data.judul_halaman.trim(),
                    subjudul_halaman: updated?.subjudul_halaman ?? form.data.subjudul_halaman.trim(),
                    gambar_bagan_struktur: null,
                });
            },
        });
    };

    const handleReset = () => {
        form.setData({
            _method: 'put',
            judul_halaman: struktur?.judul_halaman || '',
            subjudul_halaman: struktur?.subjudul_halaman || '',
            gambar_bagan_struktur: null,
        });
        form.clearErrors();
    };

    return (
        <AdminLayout
            title={title || 'Struktur Organisasi'}
            subtitle="Kelola judul pengantar dan bagan struktur organisasi kepemimpinan sekolah."
            headerActions={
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
            }
        >
            {pageMode === 'edit' && isDirty && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-warning-100 border border-warning-500/30">
                    <UnsavedBadge />
                    <span className="text-xs text-content-warning">
                        Simpan perubahan agar bagan struktur organisasi terbaru tampil di portal publik.
                    </span>
                </div>
            )}

            {pageMode === 'edit' ? (
                <div className="space-y-6">
                    <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-content-primary">
                                    Informasi &amp; Bagan Struktur Organisasi
                                </h2>
                                <p className="text-xs text-content-secondary mt-0.5">
                                    Atur judul, keterangan pengantar, serta unggah gambar bagan struktur organisasi sekolah.
                                </p>
                            </div>
                            {isDirty && <UnsavedBadge />}
                        </div>

                        <form onSubmit={handleSubmit} noValidate>
                            <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                                <div className="lg:col-span-7 space-y-4">
                                    <TitleHighlightInput
                                        id="judul_halaman"
                                        label="Judul Halaman"
                                        value={form.data.judul_halaman}
                                        onChange={(val) => form.setData('judul_halaman', val)}
                                        error={form.errors.judul_halaman}
                                        placeholder="Masukkan judul halaman struktur organisasi..."
                                    />

                                    <div>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label htmlFor="subjudul_halaman" className="block text-sm font-medium text-content-primary">
                                                Keterangan Pengantar <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {form.data.subjudul_halaman.length}/3000
                                            </span>
                                        </div>
                                        <textarea
                                            id="subjudul_halaman"
                                            rows={7}
                                            maxLength={3000}
                                            value={form.data.subjudul_halaman}
                                            onChange={(e) => form.setData('subjudul_halaman', e.target.value)}
                                            placeholder="Masukkan keterangan pengantar struktur organisasi sekolah..."
                                            className={textareaClass(Boolean(form.errors.subjudul_halaman))}
                                        />
                                        <p className="mt-1 text-xs text-content-tertiary">
                                            Jelaskan secara singkat tata kelola kepemimpinan dan pembagian tugas di sekolah.
                                        </p>
                                        {form.errors.subjudul_halaman && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {form.errors.subjudul_halaman}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="lg:col-span-5">
                                    <ImageDropzoneField
                                        id="gambar_bagan_struktur"
                                        label="Gambar Bagan Struktur Organisasi"
                                        helperText="Rasio lanskap 16:9 · JPG, PNG, WebP · Maks. 3 MB"
                                        aspectClass="aspect-video"
                                        previewMaxWidthClass="max-w-[320px]"
                                        previewUrl={baganPreviewUrl}
                                        selectedFile={form.data.gambar_bagan_struktur}
                                        serverError={form.errors.gambar_bagan_struktur}
                                        onFileSelect={(file) => form.setData('gambar_bagan_struktur', file)}
                                        onClearFile={() => form.setData('gambar_bagan_struktur', null)}
                                    />
                                </div>
                            </div>

                            <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex flex-wrap items-center justify-end gap-2.5">
                                {isDirty && (
                                    <CmsButton
                                        type="button"
                                        hierarchy="tertiary"
                                        size="md"
                                        disabled={form.processing}
                                        onClick={handleReset}
                                    >
                                        Batalkan Perubahan
                                    </CmsButton>
                                )}
                                <CmsButton
                                    type="submit"
                                    hierarchy="primary"
                                    size="md"
                                    loading={form.processing}
                                >
                                    {form.processing ? 'Menyimpan...' : 'Simpan Struktur Organisasi'}
                                </CmsButton>
                            </div>
                        </form>
                    </section>
                </div>
            ) : (
                <PublicPagePreviewFrame
                    title="Pratinjau 1:1 Halaman Publik Struktur Organisasi"
                    subtitle="Menampilkan tampilan identik dengan halaman publik /profil/struktur (termasuk Navbar & Footer)."
                    previewDevice={previewDevice}
                    onChangeDevice={setPreviewDevice}
                    onBackToEdit={() => setPageMode('edit')}
                    previewPath="/profil/struktur"
                    hasUnsavedChanges={isDirty}
                >
                    <StrukturContent
                        struktur={previewStruktur}
                        header={previewHeader}
                        preview
                        isMobilePreview={previewDevice === 'mobile'}
                    />
                </PublicPagePreviewFrame>
            )}
        </AdminLayout>
    );
}
