import React from 'react';
import { Link } from '@inertiajs/react';

/**
 * Ilustrasi Vector Empty State presisi terinspirasi dari modern UI design system:
 * Karakter menghadap papan presentasi dengan speech bubble dan ornamen dedaunan biru lembut.
 */
export function EmptyStateIllustration({ className = 'w-56 h-40 sm:w-64 sm:h-44' }) {
    return (
        <svg
            viewBox="0 0 320 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`mx-auto ${className}`}
        >
            {/* Latar Belakang Lengkungan Biru Pastel */}
            <path
                d="M50 195C50 100 95 55 160 55C225 55 270 100 270 195H50Z"
                fill="#BFDBFE"
                fillOpacity="0.75"
            />

            {/* Dedaunan / Tanaman Dekoratif di Sisi Kiri */}
            <path
                d="M75 195C72 170 85 150 92 140C92 155 88 175 75 195Z"
                fill="#93C5FD"
            />
            <path
                d="M58 195C52 175 60 155 70 148C67 165 65 180 58 195Z"
                fill="#60A5FA"
                fillOpacity="0.8"
            />
            <path
                d="M78 135C65 125 60 105 68 95C75 110 82 120 78 135Z"
                fill="#93C5FD"
            />
            <path
                d="M85 142C92 125 105 115 118 118C108 128 98 138 85 142Z"
                fill="#60A5FA"
                fillOpacity="0.7"
            />

            {/* Papan Presentasi / Whiteboard */}
            {/* Kaki / Tiang Penyangga Papan */}
            <rect x="135" y="45" width="6" height="150" rx="3" fill="#93C5FD" />
            <rect x="260" y="45" width="6" height="150" rx="3" fill="#93C5FD" />

            {/* Bingkai Papan Putih */}
            <rect
                x="120"
                y="55"
                width="145"
                height="95"
                rx="4"
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth="2"
            />
            {/* Rel Atas Papan Presentasi */}
            <rect x="115" y="50" width="155" height="7" rx="3.5" fill="#60A5FA" />

            {/* Gelembung Pesan (Chat Bubble) Biru di Papan */}
            <rect
                x="165"
                y="72"
                width="56"
                height="38"
                rx="14"
                fill="#3B82F6"
            />
            <path
                d="M172 108L165 116V108H172Z"
                fill="#3B82F6"
            />
            {/* Tiga Titik Putih (...) di dalam Bubble */}
            <circle cx="183" cy="91" r="2.5" fill="#FFFFFF" />
            <circle cx="193" cy="91" r="2.5" fill="#FFFFFF" />
            <circle cx="203" cy="91" r="2.5" fill="#FFFFFF" />

            {/* Tokoh / Karakter */}
            {/* Tubuh / Baju (Warna Karamel / Mustard) */}
            <path
                d="M110 200C110 165 118 145 138 140C155 137 172 145 178 160L168 200H110Z"
                fill="#C27835"
            />
            {/* Garis Lipatan / Detail Baju */}
            <path
                d="M148 148V180"
                stroke="#A05A1C"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <path
                d="M143 170L155 174"
                stroke="#A05A1C"
                strokeWidth="2"
                strokeLinecap="round"
            />

            {/* Lengan Karakter yang Mengarah ke Papan */}
            <path
                d="M162 145C175 146 195 152 210 152C216 152 222 149 224 153C225 156 220 160 212 161C195 163 174 158 165 155Z"
                fill="#C27835"
            />
            {/* Tangan Karakter (Menunjuk ke Arah Papan) */}
            <path
                d="M210 152C218 152 228 148 232 150C235 152 232 156 225 158C220 160 212 161 210 160Z"
                fill="#FCD34D"
            />
            <path
                d="M222 150C226 146 230 146 233 148C235 150 231 153 227 154"
                stroke="#C27835"
                strokeWidth="1.5"
                strokeLinecap="round"
            />

            {/* Leher / Kulit Belakang */}
            <path
                d="M142 128C142 135 145 142 150 143C155 142 157 135 157 128Z"
                fill="#FCD34D"
            />

            {/* Rambut Bergelombang Gelap */}
            <path
                d="M135 110C130 115 125 125 128 135C130 142 138 146 142 140C140 148 135 155 128 158C123 160 120 168 126 170C132 172 138 165 142 158C144 165 148 170 154 168C160 165 162 155 160 145C168 142 172 132 170 122C168 112 162 108 156 106C158 98 152 90 145 92C138 94 135 102 135 110Z"
                fill="#422C38"
            />

            {/* Garis Dasar Lantai */}
            <line
                x1="40"
                y1="195"
                x2="280"
                y2="195"
                stroke="#E2E8F0"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Komponen Reusable EmptyState
 */
export default function EmptyState({
    title = 'Belum Ada Data',
    description = 'Data akan ditampilkan di sini setelah ditambahkan.',
    actionText = null,
    actionHref = null,
    onAction = null,
    actionIcon = null,
    actionVariant = 'dark', // 'dark' | 'primary' | 'outline'
    compact = false,
    className = '',
    customIllustration = null,
    illustrationClassName = null,
}) {
    let buttonClass = '';
    if (actionVariant === 'dark') {
        buttonClass =
            'bg-[#1f1f1f] hover:bg-black text-white shadow-sm hover:shadow-md';
    } else if (actionVariant === 'primary') {
        buttonClass =
            'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-sm hover:shadow-md';
    } else {
        buttonClass =
            'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-blue-600';
    }

    const resolvedIllustrationClass =
        illustrationClassName ||
        (compact ? 'w-32 h-24 sm:w-36 sm:h-28' : 'w-56 h-40 sm:w-64 sm:h-44');

    const paddingClass = compact ? 'py-6 sm:py-8 px-4' : 'py-12 sm:py-16';
    const titleClass = compact
        ? 'text-base sm:text-lg font-bold text-slate-800 font-heading tracking-tight'
        : 'text-xl sm:text-2xl font-bold text-slate-800 font-heading tracking-tight';
    const descClass = compact
        ? 'text-xs text-slate-500 mt-1.5 leading-relaxed max-w-sm mx-auto font-body'
        : 'text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed max-w-sm sm:max-w-md mx-auto font-body';
    const actionBtnSizeClass = compact ? 'px-4 py-2 text-xs' : 'px-6 py-2.5 text-xs sm:text-sm';

    return (
        <div className={`${paddingClass} text-center max-w-lg mx-auto ${className}`}>
            {/* Ilustrasi */}
            <div className={`${compact ? 'mb-3.5' : 'mb-6'} flex justify-center`}>
                {customIllustration || (
                    <EmptyStateIllustration className={resolvedIllustrationClass} />
                )}
            </div>

            {/* Judul & Deskripsi */}
            <h3 className={titleClass}>
                {title}
            </h3>
            {description && (
                <p className={descClass}>
                    {description}
                </p>
            )}

            {/* Tombol Aksi */}
            {actionText && (
                <div className={`${compact ? 'mt-4' : 'mt-6'} flex justify-center`}>
                    {actionHref ? (
                        <Link
                            href={actionHref}
                            className={`inline-flex items-center gap-2 ${actionBtnSizeClass} rounded-lg font-semibold transition-all duration-200 ${buttonClass}`}
                        >
                            {actionIcon}
                            <span>{actionText}</span>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={onAction}
                            className={`inline-flex items-center gap-2 ${actionBtnSizeClass} rounded-lg font-semibold transition-all duration-200 ${buttonClass}`}
                        >
                            {actionIcon}
                            <span>{actionText}</span>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
