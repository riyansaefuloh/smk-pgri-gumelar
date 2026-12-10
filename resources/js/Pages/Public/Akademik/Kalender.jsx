import React, { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, SpotlightCard } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconCalendar,
    IconCalendarEvent,
    IconChevronLeft,
    IconChevronRight,
    IconClock,
    IconInfoCircle,
    IconMapPin,
    IconSparkles,
} from '@tabler/icons-react';

const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const NAMA_BULAN = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

function formatTanggalSingkat(raw) {
    if (!raw) return '';
    const iso = String(raw).slice(0, 10);
    const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return iso;
    const dateObj = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (Number.isNaN(dateObj.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(dateObj);
}

export default function Kalender({
    kegiatans = [],
    kategoris = [],
    header = null,
}) {
    const today = new Date();
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-11
    const [selectedDateStr, setSelectedDateStr] = useState(null); // 'YYYY-MM-DD'

    const daftarKegiatan = Array.isArray(kegiatans) ? kegiatans : [];

    // Map tanggal YYYY-MM-DD -> list kegiatan
    const eventMap = useMemo(() => {
        const map = {};
        daftarKegiatan.forEach((k) => {
            if (!k.tanggal_kegiatan) return;
            const tglStr = String(k.tanggal_kegiatan).substring(0, 10);
            if (!map[tglStr]) {
                map[tglStr] = [];
            }
            map[tglStr].push(k);
        });
        return map;
    }, [daftarKegiatan]);

    // Navigasi bulan
    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    const handleToday = () => {
        setCurrentYear(today.getFullYear());
        setCurrentMonth(today.getMonth());
        const tglHariIni = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        setSelectedDateStr(tglHariIni);
    };

    // Bangun grid hari dalam sebulan
    const calendarDays = useMemo(() => {
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Min, 1 = Sen, etc.
        const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const totalDaysPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

        const days = [];

        // Hari dari bulan sebelumnya (padding)
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            const dayNum = totalDaysPrevMonth - i;
            days.push({
                dayNumber: dayNum,
                isCurrentMonth: false,
                dateStr: null,
                hasEvent: false,
            });
        }

        // Hari dalam bulan aktif
        for (let d = 1; d <= totalDaysInMonth; d++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const hasEvent = Boolean(eventMap[dateStr] && eventMap[dateStr].length > 0);
            days.push({
                dayNumber: d,
                isCurrentMonth: true,
                dateStr,
                hasEvent,
                eventsCount: hasEvent ? eventMap[dateStr].length : 0,
            });
        }

        // Sisa padding hari berikutnya agar baris terakhir kalender genap 7 kolom
        const remainingCells = (7 - (days.length % 7)) % 7;
        for (let next = 1; next <= remainingCells; next++) {
            days.push({
                dayNumber: next,
                isCurrentMonth: false,
                dateStr: null,
                hasEvent: false,
            });
        }

        return days;
    }, [currentYear, currentMonth, eventMap]);

    // Kegiatan yang ditampilkan di sisi kanan
    const displayedEvents = useMemo(() => {
        if (selectedDateStr) {
            return eventMap[selectedDateStr] || [];
        }
        // Jika belum ada tanggal terpilih, tampilkan semua kegiatan bulan ini
        const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
        return daftarKegiatan.filter((k) =>
            k.tanggal_kegiatan && String(k.tanggal_kegiatan).startsWith(monthPrefix)
        );
    }, [selectedDateStr, eventMap, daftarKegiatan, currentYear, currentMonth]);

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Kalender Akademik & {Agenda Kegiatan}';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Temukan kalender akademik, pengumuman terbaru, jadwal kegiatan, dan agenda penting SMK PGRI Gumelar dalam satu tempat untuk membantu kamu mendapatkan informasi sekolah dengan lebih mudah.';

    const selectedDateLabel = useMemo(() => {
        if (!selectedDateStr) {
            return `Semua Agenda Bulan ${NAMA_BULAN[currentMonth]} ${currentYear}`;
        }
        const [y, m, d] = selectedDateStr.split('-');
        const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
        return new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(dateObj);
    }, [selectedDateStr, currentMonth, currentYear]);

    return (
        <PublicLayout title="Kalender Akademik">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION - PRESISI FIGMA (Node 1983:1551) */}
                <section className="pt-16 pb-10 lg:pt-20 lg:pb-14 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman, ['Kalender Akademik', 'Agenda Kegiatan'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>
                </section>

                {/* SEKSI UTAMA DUA KOLOM: KALENDER & AGENDA */}
                <section className="pb-20 lg:pb-28 bg-white">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                            {/* KOLOM KIRI: KALENDER BULANAN INTERAKTIF */}
                            <ScrollReveal immediate variant="fade-right" delay={200} className="lg:col-span-6 flex">
                                <div className="w-full bg-white border border-stroke-card rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col justify-between">
                                <div>
                                    {/* Header Kontrol Kalender */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 pb-5 sm:pb-6 border-b border-slate-100">
                                    <h3 className="text-xl sm:text-2xl font-bold text-[#252525] font-heading">
                                        {NAMA_BULAN[currentMonth]} {currentYear}
                                    </h3>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleToday}
                                            className="px-3.5 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-blue-100 text-[#4F6BED] text-xs font-bold transition"
                                        >
                                            Hari Ini
                                        </button>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={handlePrevMonth}
                                                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
                                                aria-label="Bulan Sebelumnya"
                                            >
                                                <IconChevronLeft size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNextMonth}
                                                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
                                                aria-label="Bulan Berikutnya"
                                            >
                                                <IconChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Header Nama Hari */}
                                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-5 pb-3">
                                    {NAMA_HARI.map((hari, hIdx) => (
                                        <span
                                            key={hIdx}
                                            className={`text-xs font-bold uppercase tracking-wider ${
                                                hIdx === 0 ? 'text-red-500' : 'text-slate-400'
                                            }`}
                                        >
                                            {hari}
                                        </span>
                                    ))}
                                </div>

                                {/* Grid Tanggal */}
                                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
                                    {calendarDays.map((cell, cIdx) => {
                                        if (!cell.isCurrentMonth) {
                                            return (
                                                <div
                                                    key={cIdx}
                                                    className="h-10 sm:h-12 flex items-center justify-center text-xs text-slate-300 select-none"
                                                >
                                                    {cell.dayNumber}
                                                </div>
                                            );
                                        }

                                        const isSelected = selectedDateStr === cell.dateStr;
                                        const isToday =
                                            cell.dateStr ===
                                            `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

                                        return (
                                            <button
                                                key={cIdx}
                                                type="button"
                                                onClick={() => {
                                                    if (selectedDateStr === cell.dateStr) {
                                                        setSelectedDateStr(null);
                                                    } else {
                                                        setSelectedDateStr(cell.dateStr);
                                                    }
                                                }}
                                                className={`h-10 sm:h-12 rounded-2xl flex flex-col items-center justify-center relative transition-all duration-150 cursor-pointer text-xs sm:text-sm font-semibold ${
                                                    isSelected
                                                        ? 'bg-[#4F6BED] text-white shadow-md'
                                                        : isToday
                                                        ? 'bg-[#EEF2FF] text-[#4F6BED] font-bold border border-blue-200'
                                                        : 'hover:bg-slate-50 text-[#252525]'
                                                }`}
                                            >
                                                <span>{cell.dayNumber}</span>
                                                {/* Dot Indikator Ada Kegiatan */}
                                                {cell.hasEvent && (
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                                                            isSelected ? 'bg-white' : 'bg-[#4F6BED]'
                                                        }`}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-[#4F6BED]" />
                                        <span>Terdapat agenda kegiatan</span>
                                    </div>
                                    {selectedDateStr && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedDateStr(null)}
                                            className="text-[#4F6BED] hover:underline font-semibold"
                                        >
                                            Tampilkan Semua Bulan Ini
                                        </button>
                                    )}
                                </div>
                                </div>
                            </ScrollReveal>

                            {/* KOLOM KANAN: DAFTAR AGENDA PADA TANGGAL TERPILIH */}
                            <ScrollReveal immediate variant="fade-left" delay={260} className="lg:col-span-6 flex">
                                <div className="w-full bg-white border border-stroke-card rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col">
                                <div className="flex flex-wrap items-center justify-between gap-2.5 pb-5 border-b border-slate-100">
                                    <div className="min-w-0">
                                        <span className="text-[11px] font-bold text-[#4F6BED] uppercase tracking-wider block">
                                            Agenda Kegiatan
                                        </span>
                                        <h3 className="text-base sm:text-lg font-bold text-[#252525] font-heading mt-0.5">
                                            {selectedDateLabel}
                                        </h3>
                                    </div>
                                    <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100 shrink-0">
                                        {displayedEvents.length} Kegiatan
                                    </span>
                                </div>

                                {/* Daftar Card Kegiatan */}
                                <div className="mt-6 space-y-4 flex-1 flex flex-col">
                                    {displayedEvents.length === 0 ? (
                                        <div className="my-auto">
                                            <EmptyState
                                                className="py-6 sm:py-8"
                                                illustrationClassName="w-48 h-36 sm:w-52 sm:h-40"
                                                title="Tidak Ada Agenda Terjadwal"
                                                description={
                                                    selectedDateStr
                                                        ? 'Tidak ada agenda khusus pada tanggal ini. Silakan klik tanggal lain yang memiliki penanda titik biru.'
                                                        : 'Belum ada agenda kegiatan yang dijadwalkan pada bulan ini.'
                                                }
                                                actionText={selectedDateStr ? 'Tampilkan Semua Bulan Ini' : null}
                                                actionVariant="outline"
                                                onAction={() => setSelectedDateStr(null)}
                                            />
                                        </div>
                                    ) : (
                                        displayedEvents.map((item, idx) => {
                                            const kategoriNama =
                                                item.kategori_kegiatan?.nama_kategori ||
                                                'Kegiatan Sekolah';
                                            const jamTampil =
                                                item.jam_mulai && item.jam_selesai
                                                    ? `${item.jam_mulai} - ${item.jam_selesai} WIB`
                                                    : item.jam_mulai
                                                    ? `${item.jam_mulai} WIB`
                                                    : 'Sesuai Jadwal';

                                            return (
                                                <ScrollReveal
                                                    key={item.id || idx}
                                                    variant="fade-up"
                                                    delay={idx * 60}
                                                >
                                                    <SpotlightCard className="rounded-2xl">
                                                        <div
                                                            className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 hover:border-blue-200 hover:bg-white hover:shadow-xs transition"
                                                        >
                                                    <div className="flex items-center justify-between gap-2 mb-2.5">
                                                        <span className="px-3 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#4F6BED] border border-blue-100">
                                                            {kategoriNama}
                                                        </span>
                                                        <span className="text-[11px] font-medium text-slate-400">
                                                            {formatTanggalSingkat(item.tanggal_kegiatan)}
                                                        </span>
                                                    </div>

                                                    <h4 className="text-base font-bold text-[#252525] font-heading leading-snug">
                                                        {item.nama_kegiatan}
                                                    </h4>

                                                    {item.deskripsi_kegiatan && (
                                                        <p className="text-xs text-[rgba(37,37,37,0.7)] mt-2 leading-relaxed font-body">
                                                            {item.deskripsi_kegiatan}
                                                        </p>
                                                    )}

                                                    <div className="mt-4 pt-3 border-t border-slate-200/60 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                                                        <div className="flex items-center gap-1.5">
                                                            <IconClock size={15} className="text-[#4F6BED]" />
                                                            <span>{jamTampil}</span>
                                                        </div>
                                                        {item.lokasi_kegiatan && (
                                                            <div className="flex items-center gap-1.5">
                                                                <IconMapPin size={15} className="text-rose-500" />
                                                                <span>{item.lokasi_kegiatan}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                        </div>
                                                    </SpotlightCard>
                                                </ScrollReveal>
                                            );
                                        })
                                    )}
                                </div>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
