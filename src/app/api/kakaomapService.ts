// src/app/api/kakaomapService.ts

// 실제 카카오맵 API 연동을 위한 키와 정보는 config 등에 별도로 관리되어야 합니다.
// 여기서는 일단 mock 데이터를 반환하는 함수로 구현합니다.

/**
 * 두 주소 간의 이동 거리를 Kakao Map API를 통해 계산합니다.
 * 현재는 mock 데이터를 반환합니다.
 * @param fromAddress 출발지 주소
 * @param toAddress 도착지 주소
 * @returns 두 주소 간의 거리 (킬로미터)
 */
export const getDistance = async (fromAddress: string, toAddress: string): Promise<number | null> => {
  console.log(`🗺️ KakaoMap API 호출됨: ${fromAddress} -> ${toAddress}`);
  await new Promise(resolve => setTimeout(resolve, 300)); // Simulate API call delay

  // 실제 Kakao Map API 호출 로직은 다음과 같을 수 있습니다.
  // const KAKAO_API_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_API_KEY;
  // const response = await fetch(`https://dapi.kakao.com/v2/local/geo/transcoord.json?...`);
  // const data = await response.json();
  // const distance = calculateDistanceBetweenCoordinates(coord1, coord2);

  // 여기서는 단순히 mock 데이터를 반환합니다.
  if (fromAddress && toAddress) {
    // 간단한 해싱 또는 특정 조건에 따라 다른 mock 거리 반환
    if (fromAddress.includes("강남") && toAddress.includes("신림")) return 15.7;
    if (fromAddress.includes("서울") && toAddress.includes("부산")) return 325.2;
    return 25.5; // 기본 mock 거리
  }
  return null;
};
