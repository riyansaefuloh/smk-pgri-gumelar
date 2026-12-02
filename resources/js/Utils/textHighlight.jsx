import React from 'react';

/**
 * Utility untuk Pewarnaan Judul Hero Halaman Publik (Figma IDDS)
 * Mendukung sintaks kurung kurawal {kata} serta Smart Fallback otomatis.
 */

/**
 * Render judul dengan aksen warna biru (#4F6BED)
 * Hanya mewarnai kata/frase yang dibungkus tanda kurung kurawal {kata}.
 * Jika tidak ada tanda {}, tampilkan teks polos hitam apa adanya agar fitur "Reset Hitam Semua" berfungsi penuh.
 */
export function renderHeroTitle(
    title,
    _fallbackKeywords = [],
    highlightClass = 'text-[#4F6BED]'
) {
    if (!title) return '';

    const hasBraces = /\{([^{}]+)\}/.test(title);

    // 1. Jika ada kurung kurawal {kata}
    if (hasBraces) {
        const parts = title.split(/(\{([^{}]+)\})/g);
        const result = [];

        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (!part) continue;

            if (part.startsWith('{') && part.endsWith('}')) {
                const innerText = part.slice(1, -1);
                result.push(
                    <span key={i} className={highlightClass}>
                        {innerText}
                    </span>
                );
            } else if (parts[i - 1]?.startsWith('{') && parts[i - 1]?.slice(1, -1) === part) {
                // Lewati elemen duplikat hasil regex capture group
                continue;
            } else {
                result.push(<React.Fragment key={i}>{part}</React.Fragment>);
            }
        }
        return result;
    }

    // 2. Jika tidak ada format kurung kurawal {}:
    // Kembalikan teks asli apa adanya (teks polos hitam) agar pilihan "Reset Hitam Semua" di CMS berfungsi penuh.
    return title;
}

/**
 * Hapus tanda kurung kurawal dari teks untuk keperluan teks polos / form input
 */
export function stripHighlightTags(title) {
    if (!title) return '';
    return title.replace(/[{}]/g, '');
}

/**
 * Render judul dengan pewarnaan otomatis berdasarkan daftar kata kunci
 * (Menghapus sisa tag {} jika ada; dipakai untuk judul yang warnanya mengikuti tema kartu)
 */
export function renderKeywordTitle(
    title,
    defaultTitle = '',
    keywords = [],
    highlightClass = 'text-[#4F6BED]'
) {
    const raw = stripHighlightTags(title || defaultTitle || '');
    if (!raw) return '';

    const validKeywords = keywords.filter(Boolean);
    if (validKeywords.length === 0) return raw;

    const escaped = validKeywords
        .slice()
        .sort((a, b) => b.length - a.length)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');

    return raw.split(regex).map((part, idx) =>
        validKeywords.some((kw) => kw.toLowerCase() === part.toLowerCase()) ? (
            <span key={idx} className={highlightClass}>
                {part}
            </span>
        ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
        )
    );
}

/**
 * Ekstraksi kata-kata dan status highlight dari teks mentah
 * Digunakan oleh komponen CMS (Word-Chip Click to Highlight)
 */
export function parseTitleHighlights(rawTitle) {
    if (!rawTitle) {
        return {
            cleanText: '',
            words: [],
        };
    }

    const cleanText = stripHighlightTags(rawTitle);
    const words = [];
    let wordIdx = 0;

    // Tokenisasi berdasarkan blok {} dan kata biasa
    const regex = /\{([^{}]+)\}|([^{}\s]+)/g;
    let match;

    while ((match = regex.exec(rawTitle)) !== null) {
        const highlightedPhrase = match[1];
        const normalWord = match[2];

        if (highlightedPhrase) {
            // Jika ada beberapa kata dalam satu {}, pecah menjadi per kata
            const innerWords = highlightedPhrase.trim().split(/\s+/);
            innerWords.forEach(w => {
                if (w) {
                    words.push({
                        id: wordIdx++,
                        text: w,
                        isHighlighted: true,
                    });
                }
            });
        } else if (normalWord) {
            words.push({
                id: wordIdx++,
                text: normalWord,
                isHighlighted: false,
            });
        }
    }

    return {
        cleanText,
        words,
    };
}

/**
 * Rekonstruksi string dengan tag {} dari daftar kata dan status highlight-nya
 */
export function buildRawTitleFromWords(words) {
    if (!words || words.length === 0) return '';

    return words
        .map(w => (w.isHighlighted ? `{${w.text}}` : w.text))
        .join(' ');
}
