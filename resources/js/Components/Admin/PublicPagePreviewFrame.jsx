import React, { useEffect, useRef, useState } from 'react';
import {
    IconAlertCircle,
    IconDeviceDesktop,
    IconDeviceMobile,
} from '@tabler/icons-react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';

const DESKTOP_PREVIEW_WIDTH = 1280;
const MOBILE_PREVIEW_WIDTH = 390;

/**
 * Bingkai Pratinjau Halaman Publik 1:1 untuk Mode Pratinjau di Panel Admin CMS.
 * Otomatis menskalakan viewport desktop 1280px agar muat utuh tanpa terpotong di dalam area Admin.
 */
export default function PublicPagePreviewFrame({
    title = 'Pratinjau Halaman Publik',
    subtitle = 'Tampilan 1:1 sesuai halaman publik dengan data live dari form.',
    previewDevice = 'desktop',
    onChangeDevice,
    onBackToEdit,
    previewPath = '/',
    transparentNavbar = false,
    hasUnsavedChanges = false,
    children,
}) {
    const isMobile = previewDevice === 'mobile';
    const stageRef = useRef(null);
    const [stageWidth, setStageWidth] = useState(0);

    useEffect(() => {
        const el = stageRef.current;
        if (!el || typeof ResizeObserver === 'undefined') return undefined;

        const updateWidth = () => {
            setStageWidth(el.clientWidth || 0);
        };

        updateWidth();
        const observer = new ResizeObserver(updateWidth);
        observer.observe(el);
        return () => observer.disconnect();
    }, [previewDevice]);

    const targetWidth = isMobile ? MOBILE_PREVIEW_WIDTH : DESKTOP_PREVIEW_WIDTH;
    const scale =
        stageWidth > 0 && stageWidth < targetWidth
            ? Math.max(0.45, Number((stageWidth / targetWidth).toFixed(4)))
            : 1;

    return (
        <div className="space-y-4">
            {/* Toolbar Mode & Device */}
            <div className="bg-surface-primary border border-stroke-card rounded-xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shadow-admin-card">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                        <h2 className="text-sm sm:text-base font-bold text-content-primary">
                            {title}
                        </h2>
                    </div>
                    <p className="text-xs text-content-secondary mt-0.5">{subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-stroke-card p-0.5 bg-surface-secondary">
                        <button
                            type="button"
                            onClick={() => onChangeDevice?.('desktop')}
                            className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                !isMobile
                                    ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                    : 'text-content-secondary hover:text-content-primary font-medium'
                            }`}
                        >
                            <IconDeviceDesktop size={14} className={!isMobile ? 'text-brand-500' : ''} />
                            <span>Desktop</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => onChangeDevice?.('mobile')}
                            className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs rounded transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                                isMobile
                                    ? 'bg-surface-primary border border-brand-200 text-brand-600 font-semibold shadow-xs'
                                    : 'text-content-secondary hover:text-content-primary font-medium'
                            }`}
                        >
                            <IconDeviceMobile size={14} className={isMobile ? 'text-brand-500' : ''} />
                            <span>Mobile</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Peringatan Draft Belum Disimpan */}
            {hasUnsavedChanges && (
                <div className="bg-warning-100 border border-warning-500/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-content-warning">
                        <IconAlertCircle size={15} className="shrink-0" />
                        <span>
                            Pratinjau ini menampilkan{' '}
                            <strong>perubahan yang belum disimpan</strong> ke database.
                        </span>
                    </div>
                    {onBackToEdit && (
                        <button
                            type="button"
                            onClick={onBackToEdit}
                            className="font-semibold underline text-content-warning hover:opacity-80"
                        >
                            Kembali ke Mode Edit untuk Simpan
                        </button>
                    )}
                </div>
            )}

            {/* Kanvas Halaman Publik 1:1 */}
            <div className="bg-surface-secondary border border-stroke-card rounded-xl p-2 sm:p-5">
                <div ref={stageRef} className="w-full flex justify-center overflow-hidden">
                    <div
                        style={{
                            width: `${targetWidth}px`,
                            zoom: scale,
                        }}
                        className="bg-pub-surface text-content-primary border border-stroke-card rounded-2xl shadow-xl overflow-hidden flex flex-col font-body shrink-0"
                    >
                        <div className="relative flex flex-col min-h-[540px]">
                            <div className="pointer-events-none select-none" aria-hidden="true">
                                <Navbar
                                    transparent={transparentNavbar}
                                    preview
                                    previewPath={previewPath}
                                    previewMobile={isMobile}
                                />
                            </div>

                            <main className="flex-grow">{children}</main>

                            <div className="pointer-events-none select-none" aria-hidden="true">
                                <Footer previewMobile={isMobile} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

