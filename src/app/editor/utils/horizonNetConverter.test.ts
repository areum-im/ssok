/**
 * @file HorizonNet 변환 함수 테스트
 */

import { convertHorizonNetToLayout, validateLayout, HorizonNetData } from './horizonNetConverter';

// 실제 HorizonNet 출력 데이터 (학원 방)
const testData: HorizonNetData = {
  z0: 50.0,
  z1: -22.69073486328125,
  uv: [
    [0.15796224772930145, 0.2048160880804062],   // 코너1 천장
    [0.15796224772930145, 0.6713483929634094],   // 코너1 바닥
    [0.3864966928958893, 0.24440720677375793],   // 코너2 천장
    [0.3864966928958893, 0.6381382346153259],    // 코너2 바닥
    [0.6626490950584412, 0.3036259710788727],    // 코너3 천장
    [0.6626490950584412, 0.597545325756073],     // 코너3 바닥
    [0.8014598488807678, 0.28798428177833557],   // 코너4 천장
    [0.8014598488807678, 0.6074345707893372]     // 코너4 바닥
  ]
};

// 테스트 실행
console.log("====================================");
console.log("🧪 HorizonNet → RoomLayout 변환 테스트");
console.log("====================================\n");

console.log("📥 입력 데이터:");
console.log(`  - z0 (천장): ${testData.z0}`);
console.log(`  - z1 (바닥): ${testData.z1}`);
console.log(`  - UV 좌표 개수: ${testData.uv.length}개\n`);

console.log("🔄 변환 시작...\n");

// 여러 스케일로 테스트
console.log("🔬 스케일 테스트...\n");

const scales = [0.1, 0.05, 0.03, 0.02];
scales.forEach(scale => {
  const testLayout = convertHorizonNetToLayout(testData, {
    roomName: "학원 방",
    scale: scale
  });
  console.log(`  scale=${scale} → 면적: ${testLayout.area.toFixed(2)}m² (${(testLayout.area / 3.3).toFixed(1)}평)`);
});

console.log("\n🎯 최종 변환 (scale = 0.03):\n");

const layout = convertHorizonNetToLayout(testData, {
  roomName: "학원 방",
  scale: 0.03 // 10~20평에 맞게 조정
});

console.log("\n📤 변환 결과:");
console.log(`  - 방 이름: ${layout.name}`);
console.log(`  - 면적: ${layout.area.toFixed(2)}m²`);
console.log(`  - 코너 개수: ${layout.floorPoints.length}개`);
console.log(`  - 바닥 좌표:`);
layout.floorPoints.forEach(([x, z], i) => {
  console.log(`    ${i + 1}. (${x.toFixed(2)}, ${z.toFixed(2)})`);
});

console.log("\n✅ 검증 중...");
const isValid = validateLayout(layout);

if (isValid) {
  console.log("\n🎉 변환 성공! 에디터에 적용 가능합니다!");
} else {
  console.log("\n❌ 변환 실패! 데이터를 확인하세요.");
}

console.log("\n====================================");
