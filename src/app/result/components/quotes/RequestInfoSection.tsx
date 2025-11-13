import React from 'react';
import { Package, TrendingUp, Target } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';

interface RequestInfoSectionProps {
  requestData: EstimateRequestResponse;
}

export default function RequestInfoSection({ requestData }: RequestInfoSectionProps) {
  return (
    <div className="mb-8">
      {/* 내 이사 요청 정보 */}
      <div className="bg-white rounded-xl p-4 sm:p-6 border border-[#A3B3C1]/30 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
            <Package className="w-6 h-6 text-[#6366F1]" />
          </div>
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1E293B]">내 이사 요청 정보</h2>
              <span className="px-2 py-1 text-xs font-medium bg-[#F8FAFC] text-[#64748B] rounded-xl w-fit">
                {requestData.id}
              </span>
            </div>
            <p className="text-sm text-[#64748B] mt-0.5">
              {new Date(requestData.requestedAt).toLocaleString('ko-KR')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-[#64748B] mb-1">출발지</p>
            <p className="text-sm font-medium text-[#1E293B]">
              {requestData.fromAddress.split(' ').slice(0, 3).join(' ')}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B] mb-1">도착지</p>
            <p className="text-sm font-medium text-[#1E293B]">
              {requestData.toAddress.split(' ').slice(0, 3).join(' ')}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B] mb-1">이사 날짜</p>
            <p className="text-sm font-medium text-[#1E293B]">
              {new Date(requestData.moveDate).toLocaleDateString('ko-KR')}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#64748B] mb-1">짐 규모</p>
            <p className="text-sm font-medium text-[#1E293B]">{requestData.volumeInfo}</p>
          </div>
        </div>

        {/* 추가 옵션 배지 */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#A3B3C1]/20">
          {!requestData.fromBuildingInfo.isElevatorAvailable && (
            <span className="px-3 py-1 text-xs font-medium bg-[#6366F1]/10 text-[#6366F1] rounded-full">
              출발지 엘리베이터 없음
            </span>
          )}
          {!requestData.toBuildingInfo.isElevatorAvailable && (
            <span className="px-3 py-1 text-xs font-medium bg-[#6366F1]/10 text-[#6366F1] rounded-full">
              도착지 엘리베이터 없음
            </span>
          )}
          {requestData.additionalRequests && (
            <span className="px-3 py-1 text-xs font-medium bg-[#6366F1]/10 text-[#6366F1] rounded-full">
              추가 요청사항 있음
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
