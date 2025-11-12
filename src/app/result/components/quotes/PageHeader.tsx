import React from 'react';

interface PageHeaderProps {
  status: 'REQUESTED' | 'SELECTED' | 'CANCELED' | 'COMPLETED';
  quoteCount: number;
}

export default function PageHeader({ status, quoteCount }: PageHeaderProps) {
  // 상태에 따른 배지 스타일과 텍스트
  const getStatusInfo = () => {
    if (quoteCount === 0) {
      return {
        text: '답변 대기중',
        bgColor: 'bg-yellow-500/20',
        textColor: 'text-yellow-600',
        borderColor: 'border-yellow-500/30'
      };
    }

    return {
      text: '견적 도착',
      bgColor: 'bg-green-500/20',
      textColor: 'text-green-600',
      borderColor: 'border-green-500/30'
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">받은 견적</h1>
            <p className="mt-1 text-sm text-gray-500">
              업체들이 보낸 견적을 확인하고 비교해보세요
            </p>
          </div>
          <span
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${statusInfo.bgColor} ${statusInfo.textColor} ${statusInfo.borderColor}`}
          >
            {statusInfo.text}
          </span>
        </div>
      </div>
    </header>
  );
}
