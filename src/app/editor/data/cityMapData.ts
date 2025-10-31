// 도시 맵 데이터 - lowpoly.png 재현
// ⚙️ 도로 간격: 완전히 붙어있는 도로 시스템 (간격 1씩)
// - 도로 조각들이 물리적으로 붙어서 실제 도로처럼 연속적
// - 4x4 도로 그리드로 3x3 블록 시스템 형성
// - 각 도로 위치: x/z = -12, -4, 4, 12 (블록 경계)
// - 도로 조각 간격: 1씩 (완전히 붙음)

export interface ModelData {
  modelPath: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export interface BuildingData extends ModelData {
  id: string;
  name: string;
  floors: number;
  clickable: boolean;
}

// 🛣️ 도로 배치 - 완전히 붙어있는 도로 시스템
// 세로 도로 4줄: x = -12, -4, 4, 12
// 가로 도로 4줄: z = -12, -4, 4, 12
// 각 도로 조각이 1칸 간격으로 완전히 붙어있음
// ✨ 최적화: 헬퍼 함수로 도로 생성 (반복 코드 제거)
function generateRoads(): ModelData[] {
  const roads: ModelData[] = [];
  const roadStraight = '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb';
  const roadCrossing = '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb';
  const roadPositions = [-12, -4, 4, 12]; // 4x4 도로 그리드

  // 수직 도로 4줄 (북-남 방향)
  roadPositions.forEach(x => {
    for (let z = -12; z <= 12; z++) {
      roads.push({
        modelPath: roadStraight,
        position: [x, 0, z] as [number, number, number],
        rotation: [0, Math.PI / 2, 0] as [number, number, number],
        scale: [1, 1, 1] as [number, number, number]
      });
    }
  });

  // 수평 도로 4줄 (동-서 방향)
  roadPositions.forEach(z => {
    for (let x = -12; x <= 12; x++) {
      roads.push({
        modelPath: roadStraight,
        position: [x, 0, z] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [1, 1, 1] as [number, number, number]
      });
    }
  });

  // 교차로 16개 (4x4 교차점)
  roadPositions.forEach(x => {
    roadPositions.forEach(z => {
      roads.push({
        modelPath: roadCrossing,
        position: [x, 0, z] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [1, 1, 1] as [number, number, number]
      });
    });
  });

  return roads;
}

export const roads: ModelData[] = generateRoads();

// 🏢 건물 배치 (7개 클릭 가능) - 블록 중심에 배치
// 블록 중심: (-8, -8), (0, -8), (8, -8), (-8, 0), (0, 0), (8, 0), (-8, 8), (0, 8), (8, 8)
export const buildings: BuildingData[] = [
  {
    id: 'finance_center',
    name: '부산파이낸스센터',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-g.glb',
    position: [0, 0, -8], // 중앙 상단 블록
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    floors: 10,
    clickable: true,
  },
  {
    id: 'tower_a',
    name: '삼정타워',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-skyscraper-b.glb',
    position: [-8, 0, 0], // 좌측 중앙 블록
    rotation: [0, Math.PI / 4, 0],
    scale: [1, 1, 1],
    floors: 25,
    clickable: true,
  },
  {
    id: 'tower_b',
    name: '서면 비즈니스타워',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-skyscraper-c.glb',
    position: [0, 0, 8], // 중앙 하단 블록
    rotation: [0, -Math.PI / 6, 0],
    scale: [1, 1, 1],
    floors: 22,
    clickable: true,
  },
  {
    id: 'hotel',
    name: '이비스 앰배서더',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-h.glb',
    position: [8, 0, 0], // 우측 중앙 블록
    rotation: [0, -Math.PI / 3, 0],
    scale: [1, 1, 1],
    floors: 17,
    clickable: true,
  },
  {
    id: 'office_b',
    name: '범천 오피스',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-e.glb',
    position: [-8, 0, 2], // 좌측 중앙 블록 (약간 아래)
    rotation: [0, Math.PI / 6, 0],
    scale: [1, 1, 1],
    floors: 8,
    clickable: true,
  },
  {
    id: 'shop_a',
    name: '서면 상가빌딩',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-c.glb',
    position: [2, 0, -8], // 중앙 상단 블록 (약간 우측)
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    floors: 6,
    clickable: true,
  },
  {
    id: 'shop_b',
    name: '범천 커머셜',
    modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-d.glb',
    position: [8, 0, 2], // 우측 중앙 블록 (약간 아래)
    rotation: [0, -Math.PI / 4, 0],
    scale: [1, 1, 1],
    floors: 5,
    clickable: true,
  },
];

// 🏢 배경 건물 배치 (비클릭, 장식용) - 공간 채우기
export const backgroundBuildings: ModelData[] = [
  // 블록 1 (좌상: -8, -8) - 나무 사이에 작은 건물들
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-a.glb', position: [-9, 0, -6], rotation: [0, Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-sample-a.glb', position: [-6, 0, -9], rotation: [0, -Math.PI / 4, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 2 (중상: 0, -8) - 메인 건물 주변에 작은 건물 1개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-a.glb', position: [-2, 0, -6], rotation: [0, Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 3 (우상: 8, -8) - 나무 사이에 작은 건물들
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-b.glb', position: [9, 0, -6], rotation: [0, -Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-sample-b.glb', position: [6, 0, -9], rotation: [0, Math.PI / 4, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 4 (좌중: -8, 0) - 메인 타워 주변에 작은 건물 2개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-b.glb', position: [-10, 0, -2], rotation: [0, Math.PI / 5, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-f.glb', position: [-6, 0, 1], rotation: [0, -Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 5 (중앙: 0, 0) - 중심부, 작은 건물 2개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-sample-a.glb', position: [-2, 0, -2], rotation: [0, Math.PI / 4, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-a.glb', position: [1, 0, 2], rotation: [0, -Math.PI / 6, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 6 (우중: 8, 0) - 메인 호텔 주변에 작은 건물 2개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-b.glb', position: [10, 0, -2], rotation: [0, -Math.PI / 5, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-a.glb', position: [6, 0, 1], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },

  // 블록 7 (좌하: -8, 8) - 나무 사이에 작은 건물 3개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-sample-b.glb', position: [-9, 0, 6], rotation: [0, Math.PI / 6, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-b.glb', position: [-7, 0, 7], rotation: [0, -Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-f.glb', position: [-10, 0, 10], rotation: [0, Math.PI / 5, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 8 (중하: 0, 8) - 메인 타워 주변에 작은 건물 1개
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-a.glb', position: [-2, 0, 6], rotation: [0, -Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },

  // 블록 9 (우하: 8, 8) - 비어있음, 작은 건물 3-4개로 채우기
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-sample-a.glb', position: [9, 0, 6], rotation: [0, -Math.PI / 6, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-a.glb', position: [7, 0, 7], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-b.glb', position: [10, 0, 10], rotation: [0, -Math.PI / 5, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-f.glb', position: [6, 0, 9], rotation: [0, Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },

  // 추가 건물 - 빈 공간 더 채우기 (7개)
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-skyscraper-a.glb', position: [-7, 0, -7], rotation: [0, Math.PI / 5, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-c.glb', position: [7, 0, -7], rotation: [0, -Math.PI / 5, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-d.glb', position: [-7, 0, 7], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-e.glb', position: [7, 0, 7], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/low-building-f.glb', position: [-5, 0, -8], rotation: [0, Math.PI / 4, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-skyscraper-d.glb', position: [5, 0, -8], rotation: [0, -Math.PI / 4, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/building-skyscraper-e.glb', position: [0, 0, 5], rotation: [0, Math.PI / 6, 0], scale: [0.6, 0.6, 0.6] },
];

// ❄️ 눈 장식 배치 - 눈사람, 눈 더미
export const snowDecorations: ModelData[] = [
  // 눈사람 - 블록 코너에 배치 (6개)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [-10, 0, -11], rotation: [0, Math.PI / 4, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [10, 0, -11], rotation: [0, -Math.PI / 4, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [-10, 0, 11], rotation: [0, Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [10, 0, 11], rotation: [0, -Math.PI / 3, 0], scale: [0.7, 0.7, 0.7] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [-5, 0, 0], rotation: [0, Math.PI / 6, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowman.glb', position: [5, 0, 0], rotation: [0, -Math.PI / 6, 0], scale: [0.6, 0.6, 0.6] },

  // 눈 더미 - 도로 주변과 건물 사이에 자연스럽게 (12개)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [-11, 0, -6], rotation: [0, 0, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [-11, 0, 0], rotation: [0, Math.PI / 2, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [-11, 0, 6], rotation: [0, Math.PI, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [11, 0, -6], rotation: [0, -Math.PI / 2, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [11, 0, 0], rotation: [0, Math.PI / 3, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [11, 0, 6], rotation: [0, -Math.PI / 3, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [0, 0, -11], rotation: [0, Math.PI / 4, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [0, 0, 11], rotation: [0, -Math.PI / 4, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [-6, 0, -11], rotation: [0, Math.PI / 6, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [6, 0, -11], rotation: [0, -Math.PI / 6, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-a.glb', position: [-6, 0, 11], rotation: [0, Math.PI / 5, 0], scale: [0.5, 0.5, 0.5] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/detail-snowpile-b.glb', position: [6, 0, 11], rotation: [0, -Math.PI / 5, 0], scale: [0.5, 0.5, 0.5] },

  // 크리스마스 트리 추가 (4개) - 블록 중앙
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/christmas-tree-a.glb', position: [-8, 0, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/christmas-tree-b.glb', position: [8, 0, -8], rotation: [0, Math.PI / 4, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/christmas-tree-a.glb', position: [-8, 0, 8], rotation: [0, -Math.PI / 4, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/christmas-tree-b.glb', position: [8, 0, 8], rotation: [0, Math.PI / 3, 0], scale: [1, 1, 1] },

  // 선물 상자 - 크리스마스 트리 주변 (8개)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-a.glb', position: [-7.5, 0, -8.5], rotation: [0, Math.PI / 6, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-b.glb', position: [-8.5, 0, -7.5], rotation: [0, -Math.PI / 6, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-a.glb', position: [7.5, 0, -8.5], rotation: [0, Math.PI / 4, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-b.glb', position: [8.5, 0, -7.5], rotation: [0, -Math.PI / 4, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-a.glb', position: [-7.5, 0, 8.5], rotation: [0, Math.PI / 3, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-b.glb', position: [-8.5, 0, 7.5], rotation: [0, -Math.PI / 3, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-a.glb', position: [7.5, 0, 8.5], rotation: [0, Math.PI / 5, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/gift-b.glb', position: [8.5, 0, 7.5], rotation: [0, -Math.PI / 5, 0], scale: [0.6, 0.6, 0.6] },
];

// 🎨 거리 장식 배치 - 벤치, 쓰레기통, 소화전, 화분 등
export const streetDecorations: ModelData[] = [
  // 벤치 - 블록 코너와 건물 앞 (10개)
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-a.glb', position: [-11, 0, -9], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-b.glb', position: [11, 0, -9], rotation: [0, -Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-c.glb', position: [-11, 0, 9], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-a.glb', position: [11, 0, 9], rotation: [0, -Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-b.glb', position: [-9, 0, -11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-c.glb', position: [9, 0, -11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-a.glb', position: [-9, 0, 11], rotation: [0, Math.PI, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-b.glb', position: [9, 0, 11], rotation: [0, Math.PI, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-c.glb', position: [-5, 0, -5], rotation: [0, Math.PI / 4, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/bench-a.glb', position: [5, 0, 5], rotation: [0, -Math.PI / 4, 0], scale: [1, 1, 1] },

  // 쓰레기통 - 도로 주변 (12개)
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [-11, 0, -7], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [-11, 0, -3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [-11, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [-11, 0, 7], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [11, 0, -7], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [11, 0, -3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [11, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [11, 0, 7], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [-7, 0, -11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [0, 0, -11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-a.glb', position: [7, 0, -11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/trashcan-b.glb', position: [0, 0, 11], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // 소화전 - 교차로 근처 (8개)
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [-11.5, 0, -12.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [11.5, 0, -12.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [-11.5, 0, -4.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [11.5, 0, -4.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [-11.5, 0, 4.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [11.5, 0, 4.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [-11.5, 0, 12.5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/hydrant.glb', position: [11.5, 0, 12.5], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // 화분 - 건물 앞 장식 (8개)
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-a.glb', position: [-8, 0, -6], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-b.glb', position: [-6, 0, -8], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-c.glb', position: [8, 0, -6], rotation: [0, -Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-a.glb', position: [6, 0, -8], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-b.glb', position: [-8, 0, 6], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-c.glb', position: [-6, 0, 8], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-a.glb', position: [8, 0, 6], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_city-kit-commercial_2.1/Models/GLB%20format/planter-b.glb', position: [6, 0, 8], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
];

// 🌲 나무 배치 (겨울 나무 - 눈 덮인) - 블록 내부에 배치
export const trees: ModelData[] = [
  // 블록 1 - 좌상 공원 (중심: -8, -8)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-10, 0, -10], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-8, 0, -10], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-10, 0, -8], rotation: [0, -Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-9, 0, -9], rotation: [0, Math.PI / 2, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-7, 0, -9], rotation: [0, Math.PI, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-9, 0, -7], rotation: [0, Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-8, 0, -10], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-10, 0, -8], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },

  // 블록 3 - 우상 공원 (중심: 8, -8)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [10, 0, -10], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [8, 0, -10], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [10, 0, -8], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [9, 0, -9], rotation: [0, -Math.PI / 2, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [7, 0, -9], rotation: [0, Math.PI, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [9, 0, -7], rotation: [0, -Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [8, 0, -10], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [10, 0, -8], rotation: [0, -Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },

  // 블록 7 - 좌하 공원 (중심: -8, 8)
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-10, 0, 10], rotation: [0, 0, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-8, 0, 10], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-10, 0, 8], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-9, 0, 9], rotation: [0, Math.PI / 2, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-7, 0, 9], rotation: [0, -Math.PI, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-9, 0, 7], rotation: [0, Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-8, 0, 10], rotation: [0, -Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-10, 0, 8], rotation: [0, Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-9, 0, 8], rotation: [0, -Math.PI / 6, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-b.glb', position: [-8, 0, 10], rotation: [0, Math.PI / 2, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-c.glb', position: [-10, 0, 9], rotation: [0, -Math.PI / 3, 0], scale: [0.8, 0.8, 0.8] },
  { modelPath: '/models/kenney_holiday-kit/Models/GLB%20format/tree-snow-a.glb', position: [-7, 0, 10], rotation: [0, Math.PI / 4, 0], scale: [0.8, 0.8, 0.8] },
];

// 🚗 차량 배치 - 다양한 차량으로 도로 위에 배치
export const vehicles: ModelData[] = [
  // 최좌측 도로 위 (x = -12, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/taxi.glb', position: [-12, 0, -10], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/delivery.glb', position: [-12, 0, -2], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/suv.glb', position: [-12, 0, 8], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },

  // 중좌 도로 위 (x = -4, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/hatchback.glb', position: [-4, 0, -10], rotation: [0, Math.PI, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-4, 0, 2], rotation: [0, Math.PI, 0], scale: [0.6, 0.6, 0.6] },

  // 중상 도로 위 (z = -4, 수평 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/van.glb', position: [-10, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/truck.glb', position: [2, 0, -4], rotation: [0, -Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },

  // 중하 도로 위 (z = 4, 수평 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/police.glb', position: [-10, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/ambulance.glb', position: [8, 0, 4], rotation: [0, -Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },

  // 최우측 도로 위 (x = 12, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/firetruck.glb', position: [12, 0, -8], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [12, 0, 10], rotation: [0, Math.PI, 0], scale: [0.6, 0.6, 0.6] },
];

// 💡 가로등 배치 - 교차로 근처
export const streetLights: ModelData[] = [
  // 교차로 16개 각각 옆에 배치 (약간 옆으로 이동)
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-13, 0, -13], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-5, 0, -13], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [3, 0, -13], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [11, 0, -13], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-13, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-5, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [3, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [11, 0, -5], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-13, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-5, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [3, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [11, 0, 3], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-13, 0, 11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [-5, 0, 11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [3, 0, 11], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/light-square.glb', position: [11, 0, 11], rotation: [0, 0, 0], scale: [1, 1, 1] },
];

// 모든 데이터 export
export const cityMapLayout = {
  roads,
  buildings,
  backgroundBuildings,
  trees,
  vehicles,
  streetLights,
  snowDecorations,
  streetDecorations,
};
