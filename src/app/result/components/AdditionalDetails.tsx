'use client';

import React from 'react';
import { EstimateRequestResponse } from '@/types/request';

interface AdditionalDetailsProps {
  projectData: EstimateRequestResponse;
}

export default function AdditionalDetails({ projectData }: AdditionalDetailsProps) {
  return (
    <div className="h-full overflow-y-auto p-8 bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
      <h2 className="text-2xl font-bold text-[#212121] mb-6">추가 상세 정보</h2>
      <div className="space-y-8">
        
        <div>
          <h3 className="text-lg font-semibold text-[#5D5753] mb-2">짐량 정보</h3>
          <p className="text-base text-[#212121] p-4 bg-gray-100 rounded-lg">{projectData.volumeInfo}</p>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#5D5753] mb-2">추가 요청사항</h3>
          <p className="text-base text-[#212121] p-4 bg-gray-100 rounded-lg">{projectData.additionalRequests || '없음'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-[#5D5753] mb-2">출발지 정보</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">주소</dt><dd className="font-medium text-right">{projectData.fromAddress}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">건물 종류</dt><dd className="font-medium text-right">{projectData.fromBuildingInfo.buildingType}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">층수</dt><dd className="font-medium text-right">{projectData.fromBuildingInfo.floor}층</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">엘리베이터</dt><dd className="font-medium text-right">{projectData.fromBuildingInfo.isElevatorAvailable ? '있음' : '없음'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">주차</dt><dd className="font-medium text-right">{projectData.fromBuildingInfo.isParkingAvailable ? '가능' : '불가능'}</dd></div>
            </dl>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#5D5753] mb-2">도착지 정보</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">주소</dt><dd className="font-medium text-right">{projectData.toAddress}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">건물 종류</dt><dd className="font-medium text-right">{projectData.toBuildingInfo.buildingType}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">층수</dt><dd className="font-medium text-right">{projectData.toBuildingInfo.floor}층</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">엘리베이터</dt><dd className="font-medium text-right">{projectData.toBuildingInfo.isElevatorAvailable ? '있음' : '없음'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">주차</dt><dd className="font-medium text-right">{projectData.toBuildingInfo.isParkingAvailable ? '가능' : '불가능'}</dd></div>
            </dl>
          </div>
        </div>

      </div>
    </div>
  );
}
