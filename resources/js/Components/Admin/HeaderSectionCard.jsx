import React, { useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { IconChevronDown, IconChevronUp } from '@tabler/icons-react';
import CmsButton from '@/Components/Admin/CmsButton';

/**
 * Card Collapsible Header Halaman Publik dengan simpan mandiri per modul.
 */
export default function HeaderSectionCard({
    title,
    description,
    header,
    submitUrl,
    judulPlaceholder = 'Masukkan judul header halaman...',
    subjudulPlaceholder = 'Masukkan teks pengantar singkat di bawah judul utama...',
    theme = 'hifi',
}) {
    const isLofi = theme === 'lofi';
    const hasInitialHeader = Boolean(header?.judul_header?.trim());
    const [open, setOpen] = useState(!hasInitialHeader);

    const form = useForm({
        judul_header: header?.judul_header || '',
        subjudul_header: header?.subjudul_header || '',
    });

    const isDirty = useMemo(
        () =>
            form.data.judul_header !== (header?.judul_header || '') ||
            form.data.subjudul_header !== (header?.subjudul_header || ''),
        [form.data, header]
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        form.put(submitUrl, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleReset = () => {
        form.clearErrors();
        form.setData({
            judul_header: header?.judul_header || '',
            subjudul_header: header?.subjudul_header || '',
        });
    };

    const borderCard = isLofi ? 'border-neutral-300 rounded-lg' : 'border-stroke-card rounded-xl shadow-admin-card';
    const borderDiv = isLofi ? 'border-neutral-200' : 'border-stroke-card';
    const textPrimary = isLofi ? 'text-neutral-900' : 'text-content-primary';
    const textSecondary = isLofi ? 'text-neutral-500' : 'text-content-secondary';
    const textCounter = isLofi ? 'text-neutral-400' : 'text-content-tertiary';
    const inputCls = (hasErr) =>
        isLofi
            ? 'border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-800 focus:ring-2 focus:ring-neutral-200'
            : `bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs ${
                  hasErr
                      ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                      : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
              }`;

    return (
        <section className={`bg-white border ${borderCard} overflow-hidden`}>
            <div className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${open ? `border-b ${borderDiv}` : ''}`}>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className={`text-base font-bold ${textPrimary}`}>{title}</h2>
                        {!open && isDirty && (
                            <span
                                className={
                                    isLofi
                                        ? 'inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600'
                                        : 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning'
                                }
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${isLofi ? 'bg-neutral-900' : 'bg-warning-500'}`} />
                                <span>Belum disimpan</span>
                            </span>
                        )}
                    </div>
                    {!open ? (
                        <p className={`text-sm ${isLofi ? 'text-neutral-600' : 'text-content-secondary'} truncate mt-1`}>
                            <span className={`font-medium ${textPrimary}`}>
                                {form.data.judul_header || 'Judul header belum diisi'}
                            </span>
                            {form.data.subjudul_header && (
                                <span className={textSecondary}> — {form.data.subjudul_header}</span>
                            )}
                        </p>
                    ) : (
                        <p className={`text-xs ${textSecondary} mt-0.5`}>{description}</p>
                    )}
                </div>

                <CmsButton
                    theme={theme}
                    hierarchy="secondary"
                    size="sm"
                    suffixIcon={open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
                    onClick={() => setOpen((prev) => !prev)}
                >
                    {open ? 'Tutup' : 'Ubah Header'}
                </CmsButton>
            </div>

            {open && (
                <form onSubmit={handleSubmit} noValidate className="p-5 space-y-4">
                    <div className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="header_judul_input" className={`block text-sm font-medium ${textPrimary}`}>
                                    Judul Header <span className={isLofi ? 'text-neutral-500' : 'text-content-negative'}>*</span>
                                </label>
                                <span className={`text-xs ${textCounter}`}>
                                    {form.data.judul_header.length}/200
                                </span>
                            </div>
                            <input
                                id="header_judul_input"
                                type="text"
                                maxLength={200}
                                value={form.data.judul_header}
                                onChange={(e) => form.setData('judul_header', e.target.value)}
                                placeholder={judulPlaceholder}
                                className={`w-full h-10 px-3 text-sm rounded-md border transition focus:outline-none ${inputCls(Boolean(form.errors.judul_header))}`}
                            />
                            {form.errors.judul_header && (
                                <p className={`mt-1 text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                    {form.errors.judul_header}
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="header_subjudul_input" className={`block text-sm font-medium ${textPrimary}`}>
                                    Subjudul Header
                                </label>
                                <span className={`text-xs ${textCounter}`}>
                                    {form.data.subjudul_header.length} karakter
                                </span>
                            </div>
                            <textarea
                                id="header_subjudul_input"
                                rows={3}
                                maxLength={1000}
                                value={form.data.subjudul_header}
                                onChange={(e) => form.setData('subjudul_header', e.target.value)}
                                placeholder={subjudulPlaceholder}
                                className={`w-full p-3 text-sm rounded-md border transition focus:outline-none ${inputCls(Boolean(form.errors.subjudul_header))}`}
                            />
                            <p className={`mt-1 text-xs ${textSecondary}`}>
                                Panjang ideal 100–250 karakter agar teks pengantar tetap ringkas.
                            </p>
                            {form.errors.subjudul_header && (
                                <p className={`mt-1 text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                    {form.errors.subjudul_header}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className={`pt-3 border-t ${borderDiv} flex flex-wrap items-center justify-between gap-2`}>
                        {isDirty && (
                            <span
                                className={
                                    isLofi
                                        ? 'inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600'
                                        : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning'
                                }
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${isLofi ? 'bg-neutral-900' : 'bg-warning-500'}`} />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isDirty && (
                                <CmsButton
                                    theme={theme}
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleReset}
                                    disabled={form.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                theme={theme}
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={form.processing}
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan Header'}
                            </CmsButton>
                        </div>
                    </div>
                </form>
            )}
        </section>
    );
}
