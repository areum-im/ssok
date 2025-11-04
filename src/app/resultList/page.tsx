/**
 * src/app/resultList/page.tsx
 * 사용자가 요청한 견적 목록을 보여주는 페이지
 */
'use client';

import React, { useState, useEffect } from 'react';
import RequestCard from './components/RequestCard';
import { EstimateRequestResponse } from '../../types/request';
import { getMyEstimateRequests } from '../api/requestService';

// [백엔드 연동] TODO: API가 준비되면 이 목업 데이터를 실제 API 호출로 대체해야 합니다.
const mockRequests: EstimateRequestResponse[] = [
  {
    id: 'req1',
    userId: 'user1',
    layoutId: 'layout1',
    moveDate: '2025-12-24',
    fromAddress: '서울시 강남구 테헤란로 212',
    toAddress: '서울시 종로구 세종대로 175',
    additionalRequests: '피아노 운반 특별히 주의해주세요.',
    volumeInfo: '5톤 트럭 1대',
    status: 'REQUESTED',
    requestedAt: '2025-11-10T10:00:00Z',
    fromBuildingInfo: { floor: 5, isElevatorAvailable: true, buildingType: 'APARTMENT', isParkingAvailable: true, requiredStairsWork: false },
    toBuildingInfo: { floor: 2, isElevatorAvailable: false, buildingType: 'VILLA', isParkingAvailable: false, requiredStairsWork: true },
  },
  {
    id: 'req2',
    userId: 'user1',
    layoutId: 'layout2',
    moveDate: '2025-11-30',
    fromAddress: '부산시 해운대구 우동',
    toAddress: '부산시 수영구 광안동',
    additionalRequests: null,
    volumeInfo: '1톤 트럭 1대',
    status: 'COMPLETED',
    requestedAt: '2025-10-25T14:30:00Z',
    fromBuildingInfo: { floor: 10, isElevatorAvailable: true, buildingType: 'OFFICETEL', isParkingAvailable: true, requiredStairsWork: false },
    toBuildingInfo: { floor: 3, isElevatorAvailable: true, buildingType: 'APARTMENT', isParkingAvailable: true, requiredStairsWork: false },
  },
  {
    id: 'req3',
    userId: 'user1',
    layoutId: 'layout3',
    moveDate: '2026-01-15',
    fromAddress: '인천시 연수구 송도동',
    toAddress: '서울시 마포구 상암동',
    additionalRequests: '반려동물이 있습니다.',
    volumeInfo: '2.5톤 트럭 1대',
    status: 'SELECTED',
    requestedAt: '2025-11-01T18:00:00Z',
    fromBuildingInfo: { floor: 22, isElevatorAvailable: true, buildingType: 'APARTMENT', isParkingAvailable: true, requiredStairsWork: false },
    toBuildingInfo: { floor: 8, isElevatorAvailable: true, buildingType: 'OFFICETEL', isParkingAvailable: true, requiredStairsWork: false },
  },
];

export default function ResultListPage() {
  // [백엔드 연동] TODO: 목업 데이터를 실제 API 호출로 대체할 예정
  const [requests, setRequests] = useState<EstimateRequestResponse[]>(mockRequests);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        // const data = await getMyEstimateRequests();
        // setRequests(data);
        // 목업 데이터를 사용하므로 로딩 상태만 시뮬레이션
        setTimeout(() => {
          setRequests(mockRequests);
          setIsLoading(false);
        }, 1000);
      } catch (err) {
        setError('견적 요청 목록을 불러오는 데 실패했습니다.');
        setIsLoading(false);
      }
    };

    // fetchRequests(); // 실제 API 호출 시 이 함수의 주석을 해제합니다.
    setIsLoading(false); // 목업 사용 중에는 바로 로딩 완료 처리
  }, []);

  return (
    <main className="w-full min-h-screen bg-page-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-10">
          내 견적 요청 목록
        </h1>
        
        {isLoading ? (
          <div className="text-center">로딩 중...</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : (
          <div className="space-y-6">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
