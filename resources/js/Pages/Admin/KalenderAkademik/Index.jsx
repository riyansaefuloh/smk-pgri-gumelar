import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { router, useForm } from '@inertiajs/react';
import {
    IconCalendar,
    IconClock,
    IconEdit,
    IconEye,
    IconMapPin,
    IconPlus,
    IconRefresh,
    IconSearch,
    IconTags,
    IconTrash,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import HeaderSectionCard from '@/Components/Admin/HeaderSectionCard';
import TailwindPagination from '@/Components/Admin/TailwindPagination';
import CategoryManagerDrawer from '@/Components/Admin/CategoryManagerDrawer';

function formatTanggalLengkap(raw) {
    if (!raw) {
        return '-';
    }
    const isoDate = String(raw).slice(0, 10);
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return isoDate;
    }
    return parsed.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function formatJam(raw) {
    if (!raw) {
        return '-';
    }
    return String(raw).slice(0, 5);
}

function getAgendaStatus(rawDate) {
    if (!rawDate) {
        return { label: '-', isPast: false, isToday: false };
    }
    const iso = String(rawDate).slice(0, 10);
    const now = new Date();
    const todayIso = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
    ].join('-');

    if (iso === todayIso) {
        return { label: 'Hari Ini', isPast: false, isToday: true };
    }
    if (iso > todayIso) {
        return { label: 'Mendatang', isPast: false, isToday: false };
    }
    return { label: 'Selesai', isPast: true, isToday: false };
}

/**
 * Halaman Kalender Akademik — Versi Lo-Fi Monokrom
 */
export default function KalenderAkademikIndex({
    title,
    kegiatans,
    kategoris = [],
    header,
    filters = {},
    stats = {},
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [kategoriFilter, setKategoriFilter] = useState(
        filters.kategori ? String(filters.kategori) : ''
    );
    const [waktuFilter, setWaktuFilter] = useState(filters.waktu ?? '');
    const [perPage, setPerPage] = useState(
        Number(filters.per_page || kegiatans?.per_page || 10)
    );
    const [tableLoading, setTableLoading] = useState(false);

    const isFirstRender = useRef(true);
    const perPageRef = useRef(perPage);
    perPageRef.current = perPage;

    const [kategoriDrawerOpen, setKategoriDrawerOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [previewTarget, setPreviewTarget] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Quick-add kategori inline di dalam Drawer Agenda
    const [quickAddOpen, setQuickAddOpen] = useState(false);
    const [quickKategoriName, setQuickKategoriName] = useState('');
    const [pendingKategoriName, setPendingKategoriName] = useState('');
    const [quickSaving, setQuickSaving] = useState(false);
    const [quickError, setQuickError] = useState('');

    const form = useForm({
        kategori_kegiatan_id: '',
        nama_kegiatan: '',
        tanggal_kegiatan: '',
        jam_mulai: '07:30',
        jam_selesai: '12:00',
        lokasi_kegiatan: '',
        deskripsi_kegiatan: '',
    });

    const rows = kegiatans?.data || [];
    const totalCount = stats.total ?? kegiatans?.total ?? rows.length;
    const upcomingCount = stats.upcoming ?? 0;
    const pastCount = stats.past ?? 0;

    const applyFilters = (next = {}) => {
        const params = {
            search: next.search !== undefined ? next.search : search,
            kategori: next.kategori !== undefined ? next.kategori : kategoriFilter,
            waktu: next.waktu !== undefined ? next.waktu : waktuFilter,
            per_page: next.per_page !== undefined ? next.per_page : perPageRef.current,
            page: next.page !== undefined ? next.page : 1,
        };

        const cleaned = {};
        if (params.search) cleaned.search = params.search;
        if (params.kategori) cleaned.kategori = params.kategori;
        if (params.waktu) cleaned.waktu = params.waktu;
        if (params.per_page && Number(params.per_page) !== 10) cleaned.per_page = params.per_page;
        if (params.page && Number(params.page) > 1) cleaned.page = params.page;

        setTableLoading(true);
        router.get('/admin/kalender-akademik', cleaned, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setTableLoading(false),
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            applyFilters({ page: 1 });
        }, 300);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, kategoriFilter, waktuFilter]);

    useEffect(() => {
        const hasOverlay = drawerOpen || Boolean(previewTarget) || Boolean(deleteTarget);
        if (!hasOverlay) {
            return;
        }
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const onKeyDown = (event) => {
            if (event.key !== 'Escape') {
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
            if (drawerOpen && !form.processing) {
                setDrawerOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [drawerOpen, form.processing, previewTarget, deleteTarget, deleting]);

    useEffect(() => {
        if (!pendingKategoriName) {
            return;
        }
        const matched = kategoris.find(
            (kat) => kat.nama_kategori.toLowerCase() === pendingKategoriName.toLowerCase()
        );
        if (matched) {
            form.setData('kategori_kegiatan_id', String(matched.id));
            setPendingKategoriName('');
        }
    }, [kategoris, pendingKategoriName]);

    const openCreateDrawer = () => {
        setEditingItem(null);
        form.setData({
            kategori_kegiatan_id: kategoris[0]?.id ? String(kategoris[0].id) : '',
            nama_kegiatan: '',
            tanggal_kegiatan: '',
            jam_mulai: '07:30',
            jam_selesai: '12:00',
            lokasi_kegiatan: '',
            deskripsi_kegiatan: '',
        });
        form.clearErrors();
        setQuickAddOpen(false);
        setQuickKategoriName('');
        setQuickError('');
        setDrawerOpen(true);
    };

    const openEditDrawer = (item) => {
        setEditingItem(item);
        form.setData({
            kategori_kegiatan_id: item.kategori_kegiatan_id ? String(item.kategori_kegiatan_id) : '',
            nama_kegiatan: item.nama_kegiatan || '',
            tanggal_kegiatan: item.tanggal_kegiatan ? String(item.tanggal_kegiatan).slice(0, 10) : '',
            jam_mulai: formatJam(item.jam_mulai),
            jam_selesai: formatJam(item.jam_selesai),
            lokasi_kegiatan: item.lokasi_kegiatan || '',
            deskripsi_kegiatan: item.deskripsi_kegiatan || '',
        });
        form.clearErrors();
        setQuickAddOpen(false);
        setQuickKategoriName('');
        setQuickError('');
        setDrawerOpen(true);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (editingItem) {
            form.put(`/admin/kalender-akademik/${editingItem.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setDrawerOpen(false);
                },
            });
            return;
        }

        form.post('/admin/kalender-akademik', {
            preserveScroll: true,
            onSuccess: () => {
                setDrawerOpen(false);
            },
        });
    };

    const handleQuickAddKategori = () => {
        const trimmed = quickKategoriName.trim();
        if (!trimmed) {
            setQuickError('Nama kategori wajib diisi.');
            return;
        }
        setQuickSaving(true);
        setQuickError('');
        setPendingKategoriName(trimmed);
        router.post(
            '/admin/kalender-akademik/kategori',
            { nama_kategori: trimmed },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setQuickKategoriName('');
                    setQuickAddOpen(false);
                },
                onError: (errors) => {
                    setPendingKategoriName('');
                    setQuickError(errors.nama_kategori || 'Gagal menambahkan kategori.');
                },
                onFinish: () => setQuickSaving(false),
            }
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget || deleting) {
            return;
        }
        setDeleting(true);
        router.delete(`/admin/kalender-akademik/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const resetFilters = () => {
        setSearch('');
        setKategoriFilter('');
        setWaktuFilter('');
    };

    const waktuTabs = [
        { key: '', label: `Semua (${totalCount})` },
        { key: 'upcoming', label: `Mendatang (${upcomingCount})` },
        { key: 'past', label: `Selesai (${pastCount})` },
    ];

    return (
        <AdminLayout
            title={title || 'Kalender Akademik'}
            subtitle="Kelola agenda kegiatan sekolah, ujian, rapat, dan jadwal akademik tahunan."
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <CmsButton
                        hierarchy="secondary"
                        size="md"
                        prefixIcon={<IconTags size={16} />}
                        onClick={() => setKategoriDrawerOpen(true)}
                    >
                        Kelola Kategori ({kategoris.length})
                    </CmsButton>
                    <CmsButton
                        hierarchy="primary"
                        size="md"
                        prefixIcon={<IconPlus size={16} />}
                        onClick={openCreateDrawer}
                    >
                        Tambah Agenda
                    </CmsButton>
                </div>
            }
        >
            <div className="space-y-5 text-content-primary">
                <HeaderSectionCard
                    theme="hifi"
                    title="Header Halaman Publik (Kalender Akademik)"
                    description="Judul utama dan teks pengantar di atas daftar agenda akademik portal publik."
                    header={header}
                    submitUrl="/admin/kalender-akademik/header"
                    judulPlaceholder="Masukkan judul header kalender akademik..."
                />

                {/* CARD 2: Katalog Agenda Kalender Akademik */}
                <section className="bg-surface-primary border border-stroke-card rounded-xl shadow-admin-card overflow-hidden">
                    <div className="px-5 pt-2.5 border-b border-stroke-card flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1 overflow-x-auto">
                            {waktuTabs.map((tab) => {
                                const active = waktuFilter === tab.key;
                                return (
                                    <button
                                        key={tab.key || 'all'}
                                        type="button"
                                        onClick={() => setWaktuFilter(tab.key)}
                                        className={`px-3 py-2 text-sm border-b-2 transition whitespace-nowrap ${
                                            active
                                                ? 'border-brand-500 font-bold text-brand-600'
                                                : 'border-transparent font-medium text-content-secondary hover:text-content-primary'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                        <span className="pb-2 text-xs text-content-tertiary">
                            Menampilkan {kegiatans?.from ?? 0}-{kegiatans?.to ?? 0} dari {kegiatans?.total ?? 0} agenda
                        </span>
                    </div>

                    {/* Toolbar Filter */}
                    <div className="px-5 py-3.5 bg-surface-primary border-b border-stroke-card flex flex-wrap items-center gap-2.5">
                        <div className="relative flex-1 min-w-[220px]">
                            <IconSearch
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-content-tertiary pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama kegiatan atau lokasi..."
                                className="w-full h-10 pl-9 pr-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                            />
                        </div>

                        <select
                            value={kategoriFilter}
                            onChange={(e) => setKategoriFilter(e.target.value)}
                            aria-label="Filter kategori kegiatan"
                            className="h-10 pl-3 pr-8 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                        >
                            <option value="">Semua Kategori</option>
                            {kategoris.map((kat) => (
                                <option key={kat.id} value={kat.id}>
                                    {kat.nama_kategori} ({kat.kalender_akademiks_count})
                                </option>
                            ))}
                        </select>

                        {(search || kategoriFilter || waktuFilter) && (
                            <CmsButton
                                hierarchy="secondary"
                                size="md"
                                prefixIcon={<IconRefresh size={16} />}
                                onClick={resetFilters}
                            >
                                Reset
                            </CmsButton>
                        )}
                    </div>

                    {/* Tabel Agenda */}
                    <div className={`overflow-x-auto ${tableLoading ? 'opacity-60' : ''}`}>
                        {rows.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center space-y-2.5 max-w-md mx-auto">
                                    <IconCalendar size={32} className="mx-auto text-content-disabled mb-1" />
                                    <p className="text-base font-semibold text-content-primary">
                                        {(search || kategoriFilter || waktuFilter)
                                            ? 'Agenda kegiatan tidak ditemukan'
                                            : 'Belum ada agenda kegiatan'}
                                    </p>
                                    <p className="text-sm text-content-secondary leading-relaxed">
                                        {(search || kategoriFilter || waktuFilter)
                                            ? 'Tidak ada agenda yang cocok dengan kata kunci, tab waktu, atau kategori yang dipilih.'
                                            : 'Mulai tambahkan jadwal kegiatan atau agenda kalender akademik sekolah.'}
                                    </p>
                                    <div className="pt-1">
                                        {(search || kategoriFilter || waktuFilter) ? (
                                            <CmsButton
                                                hierarchy="secondary"
                                                size="sm"
                                                prefixIcon={<IconRefresh size={14} />}
                                                onClick={resetFilters}
                                            >
                                                Reset Filter
                                            </CmsButton>
                                        ) : (
                                            <CmsButton
                                                hierarchy="secondary"
                                                size="sm"
                                                prefixIcon={<IconPlus size={14} />}
                                                onClick={openCreateDrawer}
                                            >
                                                Tambah Agenda Pertama
                                            </CmsButton>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-stroke-card bg-surface-secondary text-xs font-semibold uppercase tracking-wider text-content-primary">
                                        <th className="py-3 px-5">Tanggal & Jam</th>
                                        <th className="py-3 px-4">Kegiatan & Lokasi</th>
                                        <th className="py-3 px-4">Kategori</th>
                                        <th className="py-3 px-4">Status Waktu</th>
                                        <th className="py-3 px-5 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stroke-card">
                                    {rows.map((item) => {
                                        const agendaStatus = getAgendaStatus(item.tanggal_kegiatan);
                                        return (
                                            <tr key={item.id} className="hover:bg-surface-secondary/60 transition">
                                                <td className="py-3.5 px-5 align-top whitespace-nowrap">
                                                    <div className="text-sm font-semibold text-content-primary">
                                                        {formatTanggalLengkap(item.tanggal_kegiatan)}
                                                    </div>
                                                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-content-tertiary">
                                                        <IconClock size={13} />
                                                        <span>
                                                            {formatJam(item.jam_mulai)} – {formatJam(item.jam_selesai)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 align-top">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewTarget(item)}
                                                        className="text-left text-sm font-semibold text-content-primary hover:text-brand-600 hover:underline focus:outline-none"
                                                    >
                                                        {item.nama_kegiatan}
                                                    </button>
                                                    <div className="mt-1 flex items-center gap-1 text-xs text-content-secondary">
                                                        <IconMapPin size={13} className="shrink-0" />
                                                        <span>{item.lokasi_kegiatan}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                                    {item.kategori_kegiatan ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setKategoriFilter(String(item.kategori_kegiatan.id))}
                                                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-600 border border-brand-200 hover:bg-brand-100 transition"
                                                        >
                                                            {item.kategori_kegiatan.nama_kategori}
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-content-disabled">-</span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 align-top whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                                            agendaStatus.isToday
                                                                ? 'bg-brand-50 text-brand-600 border-brand-200 font-semibold'
                                                                : agendaStatus.isPast
                                                                  ? 'bg-positive-100 text-content-positive border-positive-500/30'
                                                                  : 'bg-warning-100 text-content-warning border-warning-500/30'
                                                        }`}
                                                    >
                                                        {agendaStatus.label}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-5 align-top whitespace-nowrap text-right">
                                                    <div className="inline-flex items-center justify-end gap-1">
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="brand"
                                                            size="icon-sm"
                                                            title="Pratinjau agenda"
                                                            aria-label={`Pratinjau ${item.nama_kegiatan}`}
                                                            onClick={() => setPreviewTarget(item)}
                                                            prefixIcon={<IconEye size={16} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="warning"
                                                            size="icon-sm"
                                                            title="Edit agenda"
                                                            aria-label={`Edit ${item.nama_kegiatan}`}
                                                            onClick={() => openEditDrawer(item)}
                                                            prefixIcon={<IconEdit size={16} />}
                                                        />
                                                        <CmsButton
                                                            hierarchy="tertiary"
                                                            tone="danger"
                                                            size="icon-sm"
                                                            title="Hapus agenda"
                                                            aria-label={`Hapus ${item.nama_kegiatan}`}
                                                            onClick={() => setDeleteTarget(item)}
                                                            prefixIcon={<IconTrash size={16} />}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Footer Pagination */}
                    {(kegiatans?.total || 0) > 0 && (
                        <div className="px-5 py-3.5 bg-surface-primary border-t border-stroke-card">
                            <TailwindPagination
                                theme="hifi"
                                currentPage={kegiatans?.current_page || 1}
                                totalPages={kegiatans?.last_page || 1}
                                pageSize={perPage}
                                onPageChange={(page) => applyFilters({ page })}
                                onPageSizeChange={(nextSize) => {
                                    setPerPage(nextSize);
                                    perPageRef.current = nextSize;
                                    applyFilters({ per_page: nextSize, page: 1 });
                                }}
                                disabled={tableLoading}
                            />
                        </div>
                    )}
                </section>
            </div>

            {/* Category Manager Slide-Over */}
            <CategoryManagerDrawer
                theme="hifi"
                open={kategoriDrawerOpen}
                onClose={() => setKategoriDrawerOpen(false)}
                title="Kelola Kategori Kegiatan"
                subtitle="Tambah, ubah, atau hapus kategori agenda kalender akademik."
                itemLabel="agenda"
                countKey="kalender_akademiks_count"
                kategoris={kategoris}
                baseUrl="/admin/kalender-akademik/kategori"
                onSelectFilter={(id) => {
                    setKategoriFilter(String(id));
                    setKategoriDrawerOpen(false);
                }}
            />

            {/* Slide-Over Drawer Tambah / Edit Agenda */}
            {drawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1.5px] transition-opacity"
                            onClick={() => !form.processing && setDrawerOpen(false)}
                        />
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="agenda-drawer-title"
                            className="relative z-10 w-full max-w-xl bg-surface-primary h-full border-l border-stroke-card flex flex-col shadow-2xl"
                        >
                            <div className="px-6 py-4 border-b border-stroke-card flex items-start justify-between gap-3 shrink-0">
                                <div>
                                    <h3
                                        id="agenda-drawer-title"
                                        className="text-base sm:text-lg font-bold text-content-primary"
                                    >
                                        {editingItem ? 'Edit Agenda Kegiatan' : 'Tambah Agenda Kegiatan'}
                                    </h3>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Lengkapi jadwal, lokasi, kategori, dan rincian kegiatan sekolah.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    disabled={form.processing}
                                    onClick={() => setDrawerOpen(false)}
                                    aria-label="Tutup panel"
                                    prefixIcon={<IconX size={16} />}
                                />
                            </div>

                            <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-content-primary">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <label
                                                htmlFor="agenda-kategori"
                                                className="block text-sm font-medium text-content-primary"
                                            >
                                                Kategori Kegiatan <span className="text-content-negative">*</span>
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setQuickAddOpen((prev) => !prev);
                                                    setQuickError('');
                                                }}
                                                className="text-xs font-semibold text-brand-600 hover:text-brand-700 underline"
                                            >
                                                {quickAddOpen ? 'Tutup form kategori' : '+ Kategori Baru'}
                                            </button>
                                        </div>

                                        <select
                                            id="agenda-kategori"
                                            value={form.data.kategori_kegiatan_id}
                                            onChange={(e) => form.setData('kategori_kegiatan_id', e.target.value)}
                                            className="w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs transition focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                        >
                                            <option value="">Pilih kategori kegiatan...</option>
                                            {kategoris.map((kat) => (
                                                <option key={kat.id} value={kat.id}>
                                                    {kat.nama_kategori}
                                                </option>
                                            ))}
                                        </select>
                                        {form.errors.kategori_kegiatan_id && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.kategori_kegiatan_id}
                                            </p>
                                        )}

                                        {quickAddOpen && (
                                            <div className="mt-2 p-3.5 rounded-xl border border-brand-200 bg-brand-50/60 space-y-2.5">
                                                <label className="block text-xs font-semibold text-content-primary">
                                                    Tambah Kategori Baru
                                                </label>
                                                <input
                                                    type="text"
                                                    maxLength={100}
                                                    value={quickKategoriName}
                                                    onChange={(e) => setQuickKategoriName(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleQuickAddKategori();
                                                        }
                                                    }}
                                                    placeholder="Masukkan nama kategori baru..."
                                                    className="w-full h-9 px-3 text-sm bg-surface-primary text-content-primary border border-stroke-input rounded-md shadow-xs focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                                                />
                                                {quickError && (
                                                    <p className="text-xs text-content-negative">{quickError}</p>
                                                )}
                                                <div className="flex items-center justify-end gap-2 pt-0.5">
                                                    <CmsButton
                                                        hierarchy="secondary"
                                                        size="sm"
                                                        onClick={() => {
                                                            setQuickAddOpen(false);
                                                            setQuickKategoriName('');
                                                            setQuickError('');
                                                        }}
                                                    >
                                                        Batal
                                                    </CmsButton>
                                                    <CmsButton
                                                        hierarchy="primary"
                                                        size="sm"
                                                        loading={quickSaving}
                                                        onClick={handleQuickAddKategori}
                                                    >
                                                        Simpan
                                                    </CmsButton>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="agenda-nama"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Nama Kegiatan <span className="text-content-negative">*</span>
                                        </label>
                                        <input
                                            id="agenda-nama"
                                            type="text"
                                            value={form.data.nama_kegiatan}
                                            onChange={(e) => form.setData('nama_kegiatan', e.target.value)}
                                            placeholder="Masukkan nama agenda kegiatan..."
                                            maxLength={200}
                                            className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.nama_kegiatan
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.nama_kegiatan && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.nama_kegiatan}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label
                                                htmlFor="agenda-tanggal"
                                                className="block text-sm font-medium text-content-primary mb-1"
                                            >
                                                Tanggal <span className="text-content-negative">*</span>
                                            </label>
                                            <input
                                                id="agenda-tanggal"
                                                type="date"
                                                value={form.data.tanggal_kegiatan}
                                                onChange={(e) => form.setData('tanggal_kegiatan', e.target.value)}
                                                className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                    form.errors.tanggal_kegiatan
                                                        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                        : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                                }`}
                                            />
                                            {form.errors.tanggal_kegiatan && (
                                                <p className="text-xs text-content-negative mt-1">
                                                    {form.errors.tanggal_kegiatan}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="agenda-jam-mulai"
                                                className="block text-sm font-medium text-content-primary mb-1"
                                            >
                                                Jam Mulai <span className="text-content-negative">*</span>
                                            </label>
                                            <input
                                                id="agenda-jam-mulai"
                                                type="time"
                                                value={form.data.jam_mulai}
                                                onChange={(e) => form.setData('jam_mulai', e.target.value)}
                                                className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                    form.errors.jam_mulai
                                                        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                        : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                                }`}
                                            />
                                            {form.errors.jam_mulai && (
                                                <p className="text-xs text-content-negative mt-1">
                                                    {form.errors.jam_mulai}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="agenda-jam-selesai"
                                                className="block text-sm font-medium text-content-primary mb-1"
                                            >
                                                Jam Selesai <span className="text-content-negative">*</span>
                                            </label>
                                            <input
                                                id="agenda-jam-selesai"
                                                type="time"
                                                value={form.data.jam_selesai}
                                                onChange={(e) => form.setData('jam_selesai', e.target.value)}
                                                className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                    form.errors.jam_selesai
                                                        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                        : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                                }`}
                                            />
                                            {form.errors.jam_selesai && (
                                                <p className="text-xs text-content-negative mt-1">
                                                    {form.errors.jam_selesai}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="agenda-lokasi"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Lokasi Kegiatan <span className="text-content-negative">*</span>
                                        </label>
                                        <input
                                            id="agenda-lokasi"
                                            type="text"
                                            value={form.data.lokasi_kegiatan}
                                            onChange={(e) => form.setData('lokasi_kegiatan', e.target.value)}
                                            placeholder="Masukkan ruang, aula, atau tempat pelaksanaan..."
                                            maxLength={200}
                                            className={`w-full h-10 px-3 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.lokasi_kegiatan
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.lokasi_kegiatan && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.lokasi_kegiatan}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="agenda-deskripsi"
                                            className="block text-sm font-medium text-content-primary mb-1"
                                        >
                                            Deskripsi Kegiatan <span className="text-content-negative">*</span>
                                        </label>
                                        <textarea
                                            id="agenda-deskripsi"
                                            rows={5}
                                            value={form.data.deskripsi_kegiatan}
                                            onChange={(e) => form.setData('deskripsi_kegiatan', e.target.value)}
                                            placeholder="Tuliskan keterangan agenda, peserta sasaran, atau catatan penting..."
                                            className={`w-full px-3 py-2 text-sm bg-surface-primary text-content-primary border rounded-md shadow-xs transition focus:outline-none ${
                                                form.errors.deskripsi_kegiatan
                                                    ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                                                    : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                                            }`}
                                        />
                                        {form.errors.deskripsi_kegiatan && (
                                            <p className="text-xs text-content-negative mt-1">
                                                {form.errors.deskripsi_kegiatan}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="px-6 py-4 bg-surface-secondary border-t border-stroke-card flex items-center justify-end gap-2">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="md"
                                        disabled={form.processing}
                                        onClick={() => setDrawerOpen(false)}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        type="submit"
                                        hierarchy="primary"
                                        size="md"
                                        loading={form.processing}
                                    >
                                        {editingItem ? 'Perbarui Agenda' : 'Simpan Agenda'}
                                    </CmsButton>
                                </div>
                            </form>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Modal Pratinjau Agenda */}
            {previewTarget &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                        onClick={() => setPreviewTarget(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="agenda-preview-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-lg bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl"
                        >
                            <div className="px-5 py-3.5 border-b border-stroke-card flex items-center justify-between shrink-0">
                                <h3
                                    id="agenda-preview-title"
                                    className="text-base sm:text-lg font-bold text-content-primary"
                                >
                                    Pratinjau Agenda Kegiatan
                                </h3>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={() => setPreviewTarget(null)}
                                    aria-label="Tutup pratinjau"
                                    prefixIcon={<IconX size={16} />}
                                />
                            </div>

                            <div className="p-5 space-y-4 text-content-primary">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        {previewTarget.kategori_kegiatan && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-600 border border-brand-200">
                                                {previewTarget.kategori_kegiatan.nama_kategori}
                                            </span>
                                        )}
                                        {(() => {
                                            const status = getAgendaStatus(previewTarget.tanggal_kegiatan);
                                            return (
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                                        status.isToday
                                                            ? 'bg-brand-50 text-brand-600 border-brand-200 font-semibold'
                                                            : status.isPast
                                                              ? 'bg-positive-100 text-content-positive border-positive-500/30'
                                                              : 'bg-warning-100 text-content-warning border-warning-500/30'
                                                    }`}
                                                >
                                                    {status.label}
                                                </span>
                                            );
                                        })()}
                                    </div>
                                    <span className="text-xs text-content-tertiary">
                                        {formatTanggalLengkap(previewTarget.tanggal_kegiatan)} • {formatJam(previewTarget.jam_mulai)} – {formatJam(previewTarget.jam_selesai)} WIB
                                    </span>
                                </div>

                                <h4 className="text-lg font-bold text-content-primary">{previewTarget.nama_kegiatan}</h4>

                                <div className="flex items-center gap-1.5 text-xs text-content-secondary pb-2 border-b border-stroke-card">
                                    <IconMapPin size={14} className="shrink-0 text-brand-500" />
                                    <span>{previewTarget.lokasi_kegiatan}</span>
                                </div>

                                <p className="whitespace-pre-line text-sm text-content-secondary leading-relaxed">
                                    {previewTarget.deskripsi_kegiatan}
                                </p>
                            </div>

                            <div className="px-5 py-3.5 bg-surface-secondary border-t border-stroke-card flex items-center justify-end gap-2 shrink-0">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="sm"
                                    onClick={() => setPreviewTarget(null)}
                                >
                                    Tutup
                                </CmsButton>
                                <CmsButton
                                    hierarchy="primary"
                                    size="sm"
                                    prefixIcon={<IconEdit size={14} />}
                                    onClick={() => {
                                        const item = previewTarget;
                                        setPreviewTarget(null);
                                        openEditDrawer(item);
                                    }}
                                >
                                    Edit Agenda
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* Modal Konfirmasi Hapus */}
            {deleteTarget &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-brand-900/35 backdrop-blur-[1.5px] p-4"
                        onClick={() => !deleting && setDeleteTarget(null)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="agenda-delete-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative z-10 w-full max-w-md bg-surface-primary border border-stroke-card rounded-xl overflow-hidden shadow-2xl"
                        >
                            <div className="px-5 py-3.5 border-b border-stroke-card">
                                <h3
                                    id="agenda-delete-title"
                                    className="text-base font-bold text-content-primary"
                                >
                                    Hapus Agenda Kegiatan?
                                </h3>
                            </div>
                            <div className="p-5 space-y-4">
                                <p className="text-sm text-content-secondary leading-relaxed">
                                    Apakah Anda yakin ingin menghapus agenda{' '}
                                    <span className="font-semibold text-content-primary">
                                        "{deleteTarget.nama_kegiatan}"
                                    </span>
                                    ? Tindakan ini tidak dapat dibatalkan.
                                </p>
                                <div className="pt-3 border-t border-stroke-card flex items-center justify-end gap-2">
                                    <CmsButton
                                        hierarchy="secondary"
                                        size="sm"
                                        disabled={deleting}
                                        onClick={() => setDeleteTarget(null)}
                                    >
                                        Batal
                                    </CmsButton>
                                    <CmsButton
                                        hierarchy="primary"
                                        tone="danger"
                                        size="sm"
                                        loading={deleting}
                                        onClick={confirmDelete}
                                    >
                                        {deleting ? 'Menghapus...' : 'Hapus Agenda'}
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
