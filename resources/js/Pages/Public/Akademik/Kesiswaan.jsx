import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import EmptyState from '@/Components/EmptyState';
import ScrollReveal, { SplitTextReveal, SpotlightCard } from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconCalendar,
    IconCheck,
    IconChevronDown,
    IconClock,
    IconSearch,
    IconSparkles,
    IconUsers,
    IconX,
} from '@tabler/icons-react';

export default function Kesiswaan({
    kegiatans = [],
    kategoris = [],
    header = null,
    kategori_aktif = null,
}) {
    const [selectedKategoriId, setSelectedKategoriId] = useState(kategori_aktif || 'all');
    const [searchInput, setSearchInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isKategoriOpen, setIsKategoriOpen] = useState(false);
    const dropdownRef = useRef(null);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearchQuery(searchInput);
    };

    // Menutup dropdown saat klik di luar area
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsKategoriOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const daftarKegiatan = Array.isArray(kegiatans) ? kegiatans : [];

    // Kategori list
    const kategoriTabs = useMemo(() => {
        const listKategori = Array.isArray(kategoris) ? kategoris : [];
        return [{ id: 'all', nama_kategori: 'Semua Kegiatan' }, ...listKategori];
    }, [kategoris]);

    const activeKategoriObj = kategoriTabs.find((t) => String(t.id) === String(selectedKategoriId));
    const activeKategoriLabel = activeKategoriObj ? activeKategoriObj.nama_kategori : 'Semua Kegiatan';

    // Filter kegiatan aktif berdasarkan Kategori & Kata Kunci Pencarian
    const filteredKegiatans = useMemo(() => {
        let list = daftarKegiatan;
        if (selectedKategoriId !== 'all') {
            list = list.filter((k) => {
                if (k.kategori_kesiswaan_id) {
                    return String(k.kategori_kesiswaan_id) === String(selectedKategoriId);
                }
                if (k.kategori_kesiswaan?.id) {
                    return String(k.kategori_kesiswaan.id) === String(selectedKategoriId);
                }
                const targetKat = kategoriTabs.find((t) => String(t.id) === String(selectedKategoriId));
                return targetKat && (k.kategori === targetKat.nama_kategori || k.kategori_kesiswaan?.nama_kategori === targetKat.nama_kategori);
            });
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((k) =>
                (k.nama_kegiatan && k.nama_kegiatan.toLowerCase().includes(q)) ||
                (k.deskripsi && k.deskripsi.toLowerCase().includes(q)) ||
                (k.jadwal_lokasi && k.jadwal_lokasi.toLowerCase().includes(q))
            );
        }
        return list;
    }, [daftarKegiatan, selectedKategoriId, kategoriTabs, searchQuery]);

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Kegiatan {Ekstrakurikuler} & {Kokurikuler}';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Wadah pembinaan karakter, minat, bakat, kepemimpinan, dan kreativitas siswa SMK PGRI Gumelar di luar jam pembelajaran formal.';

    return (
        <PublicLayout title="Ekstrakurikuler & Kokurikuler">
            <div className="bg-white min-h-screen">
                {/* HERO TITLE SECTION */}
                <section className="pt-16 pb-10 lg:pt-20 lg:pb-12 text-center max-w-4xl mx-auto px-4 sm:px-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                        <SplitTextReveal immediate>
                            {renderHeroTitle(judulHalaman, ['Ekstrakurikuler', 'Kokurikuler', 'Ekstrakulikuler', 'Kokulikuler'])}
                        </SplitTextReveal>
                    </h1>
                    <ScrollReveal immediate variant="blur-up" delay={140}>
                        <p className="text-sm sm:text-base text-[rgba(37,37,37,0.7)] max-w-2xl mx-auto mt-4 leading-relaxed font-body">
                            {subjudulHalaman}
                        </p>
                    </ScrollReveal>

                    {/* SEARCH & FILTER BAR (SEPERTI BERITA) */}
                    <ScrollReveal immediate variant="fade-up" delay={220} className="mt-8 max-w-3xl mx-auto relative z-30">
                        <form
                            onSubmit={handleSearchSubmit}
                            className="flex flex-col sm:flex-row items-center gap-3 bg-white p-2 rounded-2xl sm:rounded-full border border-slate-200/90 shadow-xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all"
                        >
                            <div className="flex items-center gap-2.5 px-4 flex-grow w-full">
                                <IconSearch size={20} className="text-blue-500 shrink-0" />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSearchInput(val);
                                        if (val === '') {
                                            setSearchQuery('');
                                        }
                                    }}
                                    placeholder="Cari kegiatan ekstrakurikuler..."
                                    className="w-full text-xs sm:text-sm text-[#252525] bg-transparent border-none focus:outline-hidden focus:ring-0 placeholder:text-slate-400 py-1 font-body"
                                />
                                {searchInput && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchInput('');
                                            setSearchQuery('');
                                        }}
                                        className="text-slate-400 hover:text-slate-600 transition p-1"
                                    >
                                        <IconX size={16} />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-3 relative">
                                {/* Custom Dropdown Kategori */}
                                <div className="relative flex-1 sm:flex-initial min-w-0 sm:w-auto" ref={dropdownRef}>
                                    <button
                                        type="button"
                                        onClick={() => setIsKategoriOpen(!isKategoriOpen)}
                                        className={`text-xs sm:text-sm font-medium rounded-full px-4 py-2 flex items-center justify-between gap-2.5 transition w-full sm:w-auto sm:min-w-[155px] focus:outline-none ${
                                            isKategoriOpen
                                                ? 'bg-blue-50/60 border border-blue-500 text-blue-600 ring-2 ring-blue-500/20'
                                                : 'bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#252525] hover:border-slate-300'
                                        }`}
                                    >
                                        <span className="truncate">{activeKategoriLabel}</span>
                                        <IconChevronDown
                                            size={16}
                                            className={`transition-transform duration-200 shrink-0 ${
                                                isKategoriOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                                            }`}
                                        />
                                    </button>

                                    {/* MENU POPUP KATEGORI */}
                                    {isKategoriOpen && (
                                        <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full min-w-[200px] sm:w-60 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                                            <div className="px-3.5 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-left">
                                                Kategori Kegiatan
                                            </div>
                                            <div className="max-h-60 overflow-y-auto space-y-0.5 px-1.5">
                                                {kategoriTabs.map((tab) => {
                                                    const isAktif = String(selectedKategoriId) === String(tab.id);
                                                    return (
                                                        <button
                                                            key={tab.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedKategoriId(tab.id);
                                                                setIsKategoriOpen(false);
                                                            }}
                                                            className={`w-full text-left px-3.5 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between transition ${
                                                                isAktif
                                                                    ? 'bg-blue-50 text-blue-600 font-semibold'
                                                                    : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600'
                                                            }`}
                                                        >
                                                            <span className="truncate">{tab.nama_kategori}</span>
                                                            {isAktif && (
                                                                <IconCheck size={16} className="text-blue-600 shrink-0" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition shrink-0 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                >
                                    Cari
                                </button>
                            </div>
                        </form>
                    </ScrollReveal>
                </section>

            {/* GRID KARTU KEGIATAN KESISWAAN */}
            <section className="pb-20 lg:pb-28 bg-white">
                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                    {filteredKegiatans.length === 0 ? (
                        <EmptyState
                            title={
                                searchQuery
                                    ? 'Kegiatan Tidak Ditemukan'
                                    : daftarKegiatan.length === 0
                                        ? 'Belum Ada Kegiatan Kesiswaan'
                                        : 'Belum Ada Kegiatan Pada Kategori Ini'
                            }
                            description={
                                searchQuery
                                    ? `Tidak ada kegiatan yang cocok dengan kata kunci "${searchQuery}".`
                                    : daftarKegiatan.length === 0
                                        ? 'Data kegiatan ekstrakurikuler, kokurikuler, dan organisasi kesiswaan belum tersedia saat ini.'
                                        : 'Belum ada data kegiatan kesiswaan atau ekstrakurikuler yang terdaftar pada kategori yang dipilih.'
                            }
                            actionText={
                                searchQuery || selectedKategoriId !== 'all'
                                    ? 'Reset Pencarian & Filter'
                                    : null
                            }
                            actionVariant="dark"
                            onAction={() => {
                                setSearchInput('');
                                setSearchQuery('');
                                setSelectedKategoriId('all');
                            }}
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                            {filteredKegiatans.map((item, idx) => {
                                const kategoriNama =
                                    item.kategori_kesiswaan?.nama_kategori ||
                                    item.kategori ||
                                    'Ekstrakurikuler';

                                return (
                                    <ScrollReveal
                                        key={item.id || idx}
                                        variant="tilt-up"
                                        delay={(idx % 3) * 80}
                                        className="h-full"
                                    >
                                        <SpotlightCard className="h-full rounded-3xl">
                                            <div
                                                className="h-full bg-white border border-stroke-card rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between hover:border-blue-200 group"
                                            >
                                        <div>
                                            {/* Foto Header Kegiatan */}
                                            <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 border-b border-slate-100">
                                                <img
                                                    src={
                                                        item.foto_sampul ||
                                                        (idx % 4 === 0
                                                            ? 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80'
                                                            : idx % 4 === 1
                                                            ? 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80'
                                                            : idx % 4 === 2
                                                            ? 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80'
                                                            : 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80')
                                                    }
                                                    alt={item.nama_kegiatan}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src =
                                                            'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80';
                                                    }}
                                                />
                                            </div>

                                            {/* Body Card */}
                                            <div className="p-6 sm:p-7">
                                                {/* Badge Header Nomor & Kategori */}
                                                <div className="flex items-center justify-between gap-3 mb-4">
                                                    <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F6BED] font-bold text-xs flex items-center justify-center font-number">
                                                        {String(idx + 1).padStart(2, '0')}
                                                    </span>
                                                    <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4F6BED] border border-blue-100">
                                                        {kategoriNama}
                                                    </span>
                                                </div>

                                                {/* Nama Kegiatan */}
                                                <h3 className="text-xl font-bold text-[#252525] font-heading leading-snug line-clamp-2">
                                                    {item.nama_kegiatan}
                                                </h3>

                                                {/* Deskripsi */}
                                                <p className="text-xs sm:text-sm text-[rgba(37,37,37,0.7)] mt-3 leading-relaxed font-body">
                                                    {item.deskripsi}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Jadwal & Lokasi Pelaksanaan */}
                                        {item.jadwal_lokasi && (
                                            <div className="px-6 pb-6 sm:px-7 sm:pb-7 pt-0">
                                                <div className="pt-4 border-t border-slate-100">
                                                    <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-[#252525]">
                                                        <IconClock
                                                            size={16}
                                                            className="text-[#4F6BED] shrink-0 mt-0.5"
                                                        />
                                                        <div>
                                                            <span className="font-semibold block text-[11px] text-slate-500 uppercase tracking-wider">
                                                                Jadwal & Lokasi:
                                                            </span>
                                                            <span className="font-medium">
                                                                {item.jadwal_lokasi}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                            </div>
                                        </SpotlightCard>
                                    </ScrollReveal>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    </PublicLayout>
    );
}
