import React from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import TefaContent from '@/Components/Public/TefaContent';

export default function TefaIndex({ bengkel = null, header = null }) {
    return (
        <PublicLayout title="Teaching Factory (TEFA)">
            <TefaContent bengkel={bengkel} header={header} />
        </PublicLayout>
    );
}
