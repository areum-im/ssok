'use client';

import FloorPlanSearch from './FloorPlanSearch';
import { useRouter }  from 'next/navigation'; 

export default function FloorPlanSearchPage() { 
  const router = useRouter();

  const handleSelectFloorPlan = (floorPlan: any) => {
    // 여기에 선택된 도면 정보를 처리하는 로직을 추가
    console.log("Selected Floor Plan:", floorPlan);
    // 예: 다른 페이지로 이동하거나 상태 업데이트
  };

  const handleBack = () => {
    router.back(); // 뒤로 가기
};

return <FloorPlanSearch onSelectFloorPlan={handleSelectFloorPlan} onBack={handleBack} />;
}