import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import BerandaContent from '@/Components/Public/BerandaContent';

export default function Beranda({
    beranda,
    jurusan = [],
    karya_terbaru = [],
    ekstrakurikuler = [],
    berita_terbaru = [],
    mitra_dudi = [],
    testimoni_alumni = [],
}) {
    return (
        <PublicLayout title="Beranda" transparentNavbar>
            <BerandaContent
                beranda={beranda}
                jurusan={jurusan}
                karya_terbaru={karya_terbaru}
                ekstrakurikuler={ekstrakurikuler}
                berita_terbaru={berita_terbaru}
                mitra_dudi={mitra_dudi}
                testimoni_alumni={testimoni_alumni}
            />
        </PublicLayout>
    );
}
