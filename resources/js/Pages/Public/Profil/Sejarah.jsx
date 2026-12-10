import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import SejarahContent from '@/Components/Public/SejarahContent';

export default function Sejarah({ sejarah, header }) {
    return (
        <PublicLayout title="Sejarah Sekolah">
            <SejarahContent sejarah={sejarah} header={header} />
        </PublicLayout>
    );
}
