import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import TentangContent from '@/Components/Public/TentangContent';

export default function Tentang({ tentang, header }) {
    return (
        <PublicLayout title="Tentang Sekolah">
            <TentangContent tentang={tentang} header={header} />
        </PublicLayout>
    );
}
