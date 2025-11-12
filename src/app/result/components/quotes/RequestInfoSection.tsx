import React from 'react';
import { Package, TrendingUp, Target } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';

interface RequestInfoSectionProps {
  requestData: EstimateRequestResponse;
}

export default function RequestInfoSection({ requestData }: RequestInfoSectionProps) {
  const requestMethod = 'AUCTION'; // TODO: requestData에서 가져오기 (현재 타입에 없음)

  return (
    <div className="flex gap-6 mb-8">
      {/* 좌측: 요청 방식 표시 (읽기 전용) */}
      <div className="flex flex-col gap-3">
        <div
          className={`w-32 py-4 px-4 rounded-xl border-2 transition-all ${
            requestMethod === 'AUCTION'
              ? 'bg-[#7000E3] border-[#7000E3] text-white shadow-lg'
              : 'bg-white border-gray-200'
          }`}
        >
          <TrendingUp
            className={`w-6 h-6 mx-auto mb-2 ${
              requestMethod === 'AUCTION' ? 'text-white' : 'text-[#7000E3]'
            }`}
          />
          <p
            className={`text-sm text-center ${
              requestMethod === 'AUCTION' ? 'text-white' : 'text-gray-900'
            }`}
          >
            역경매
          </p>
          <p
            className={`text-xs text-center mt-1 ${
              requestMethod === 'AUCTION' ? 'text-white/80' : 'text-gray-500'
            }`}
          >
            여러 업체
          </p>
        </div>

        <div
          className={`w-32 py-4 px-4 rounded-xl border-2 transition-all ${
            requestMethod === 'DIRECT'
              ? 'bg-[#7000E3] border-[#7000E3] text-white shadow-lg'
              : 'bg-white border-gray-200'
          }`}
        >
          <Target
            className={`w-6 h-6 mx-auto mb-2 ${
              requestMethod === 'DIRECT' ? 'text-white' : 'text-[#7000E3]'
            }`}
          />
          <p
            className={`text-sm text-center ${
              requestMethod === 'DIRECT' ? 'text-white' : 'text-gray-900'
            }`}
          >
            직접 선택
          </p>
          <p
            className={`text-xs text-center mt-1 ${
              requestMethod === 'DIRECT' ? 'text-white/80' : 'text-gray-500'
            }`}
          >
            단일 업체
          </p>
        </div>
      </div>

      {/* 우측: 내 이사 요청 정보 */}
      <div className="flex-1 bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#7000E3]/10 flex items-center justify-center">
            <Package className="w-6 h-6 text-[#7000E3]" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">내 이사 요청 정보</h2>
              <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                {requestData.id}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {new Date(requestData.requestedAt).toLocaleString('ko-KR')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">출발지</p>
            <p className="text-sm font-medium text-gray-900">
              {requestData.fromAddress.split(' ').slice(0, 3).join(' ')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">도착지</p>
            <p className="text-sm font-medium text-gray-900">
              {requestData.toAddress.split(' ').slice(0, 3).join(' ')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">이사 날짜</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date(requestData.moveDate).toLocaleDateString('ko-KR')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500 mb-1">짐 규모</p>
            <p className="text-sm font-medium text-gray-900">{requestData.volumeInfo}</p>
          </div>
        </div>

        {/* 추가 옵션 배지 */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          {!requestData.fromBuildingInfo.isElevatorAvailable && (
            <span className="px-3 py-1 text-xs font-medium bg-[#7000E3]/10 text-[#7000E3] rounded-full">
              출발지 엘리베이터 없음
            </span>
          )}
          {!requestData.toBuildingInfo.isElevatorAvailable && (
            <span className="px-3 py-1 text-xs font-medium bg-[#7000E3]/10 text-[#7000E3] rounded-full">
              도착지 엘리베이터 없음
            </span>
          )}
          {requestData.additionalRequests && (
            <span className="px-3 py-1 text-xs font-medium bg-[#7000E3]/10 text-[#7000E3] rounded-full">
              추가 요청사항 있음
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
