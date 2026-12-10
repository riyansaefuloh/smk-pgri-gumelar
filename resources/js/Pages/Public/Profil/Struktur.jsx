import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import StrukturContent from '@/Components/Public/StrukturContent';

export default function Struktur({ struktur = null, header = null }) {
    return (
        <PublicLayout title="Struktur Organisasi">
            <StrukturContent struktur={struktur} header={header} />
        </PublicLayout>
    );
}
