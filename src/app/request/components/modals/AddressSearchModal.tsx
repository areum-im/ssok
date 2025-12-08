'use client';

import React from 'react';
import DaumPostcodeEmbed from 'react-daum-postcode';
import { SSoKModal } from '@/components/design-system/SSoKModal';

interface AddressSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onComplete: (address: string) => void;
}

export default function AddressSearchModal({
    isOpen,
    onClose,
    onComplete,
}: AddressSearchModalProps) {
    const handleComplete = (data: any) => {
        let fullAddress = data.address;
        let extraAddress = '';

        if (data.addressType === 'R') {
            if (data.bname !== '') {
                extraAddress += data.bname;
            }
            if (data.buildingName !== '') {
                extraAddress += extraAddress !== '' ? `, ${data.buildingName}` : data.buildingName;
            }
            fullAddress += extraAddress !== '' ? ` (${extraAddress})` : '';
        }

        onComplete(fullAddress);
        onClose();
    };

    return (
        <SSoKModal
            isOpen={isOpen}
            onClose={onClose}
            title="주소 검색"
            description="정확한 이사 견적을 위해 주소를 검색해주세요"
        >
            <div className="h-[500px] w-full">
                <DaumPostcodeEmbed
                    onComplete={handleComplete}
                    style={{ height: '100%', width: '100%' }}
                    autoClose={false}
                />
            </div>
        </SSoKModal>
    );
}
