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

export default function RequestCard({ request }: RequestCardProps) {
  const statusInfo = getStatusText(request.status);

  return (
    <div className="bg-iso-secondary-bg rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-sm text-gray-500">이사 요청일: {new Date(request.requestedAt).toLocaleDateString()}</p>
            <p className={`text-lg font-bold ${statusInfo.color}`}>{statusInfo.text}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">이사 희망일</p>
            <p className="text-base text-iso-secondary-text">{new Date(request.moveDate).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          <div className="flex items-center">
            <span className="font-semibold w-16 shrink-0">출발지</span>
            <span className="text-gray-700">{request.fromAddress}</span>
          </div>
          <div className="flex items-center">
            <span className="font-semibold w-16 shrink-0">도착지</span>
            <span className="text-gray-700">{request.toAddress}</span>
          </div>
        </div>

        <Link href={`/result/${request.id}`} passHref>
          <button className="w-full text-white font-bold py-3 px-4 rounded-lg bg-iso-gradient hover:bg-iso-gradient-hover shadow-iso-button transition-all duration-300">
            견적 상세 보기
          </button>
        </Link>
      </div>
    </div>
  );
}
