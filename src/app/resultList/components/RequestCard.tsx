/**
 * src/app/resultList/components/RequestCard.tsx
 * 내가 요청한 견적 정보를 보여주는 카드 컴포넌트
 */
'use client';

import React from 'react';
import Link from 'next/link';
import { EstimateRequestResponse } from '../../../types/request';

interface RequestCardProps {
  request: EstimateRequestResponse;
  isSelected?: boolean; // isSelected prop 추가
}

const getStatusText = (status: EstimateRequestResponse['status']) => {
  switch (status) {
    case 'REQUESTED':
      return { text: '견적 받는 중', color: 'text-blue-500' };
    case 'SELECTED':
      return { text: '업체 선택완료', color: 'text-green-500' };
    case 'CANCELED':
      return { text: '취소됨', color: 'text-red-500' };
    case 'COMPLETED':
      return { text: '이사완료', color: 'text-gray-500' };
    default:
      return { text: '알 수 없음', color: 'text-gray-500' };
  }
};

export default function RequestCard({ request, isSelected = false }: RequestCardProps) {
  const statusInfo = getStatusText(request.status);

  return (
    <Link href={`/result/${request.id}`} passHref className="block">
      <div 
        className={`
          bg-[#FAFAFA] rounded-2xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] overflow-hidden 
          transform hover:-translate-y-1 transition-all duration-300 border-2
          ${isSelected ? 'border-[#6841E3]' : 'border-transparent'}
        `}
      >
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-[#5D5753]">요청일: {new Date(request.requestedAt).toLocaleDateString()}</p>
              <p className={`text-lg font-bold ${statusInfo.color}`}>{statusInfo.text}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-[#212121]">이사 희망일</p>
              <p className="text-base text-[#5D5753]">{new Date(request.moveDate).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center">
              <span className="font-semibold w-16 shrink-0 text-[#212121]">출발지</span>
              <span className="text-gray-700">{request.fromAddress}</span>
            </div>
            <div className="flex items-center">
              <span className="font-semibold w-16 shrink-0 text-[#212121]">도착지</span>
              <span className="text-gray-700">{request.toAddress}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
