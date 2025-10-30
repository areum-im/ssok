// 도시 맵 데이터 - lowpoly.png 재현
// ⚙️ 도로 간격: 완전히 연결된 도로 시스템 (간격 2씩)
// - 도로가 서로 붙어있어 실제 도로처럼 연속적
// - 4x4 도로 그리드로 3x3 블록 시스템 형성
// - 각 도로 위치: x/z = -12, -4, 4, 12 (간격 8씩, 블록 크기 6)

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

// 🛣️ 도로 배치 - 완전히 연결된 도로 시스템
// 세로 도로 4줄: x = -12, -4, 4, 12
// 가로 도로 4줄: z = -12, -4, 4, 12
// 각 줄마다 도로가 2칸 간격으로 촘촘하게 배치되어 연속적으로 연결됨
export const roads: ModelData[] = [
  // === 수직 도로 1열 (x = -12) - 최좌측 ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, -2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-12, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // === 수직 도로 2열 (x = -4) - 중좌 ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, -2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-4, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // === 수직 도로 3열 (x = 4) - 중우 ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, -2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [4, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // === 수직 도로 4열 (x = 12) - 최우측 ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, -2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 2], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 6], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 8], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 10], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [12, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },

  // === 수평 도로 1열 (z = -12) - 최상단 (교차로 제외) ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-10, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-8, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-6, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-2, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [0, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [2, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [6, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [8, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [10, 0, -12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },

  // === 수평 도로 2열 (z = -4) - 중상 (교차로 제외) ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-10, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-8, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-6, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-2, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [0, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [2, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [6, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [8, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [10, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },

  // === 수평 도로 3열 (z = 4) - 중하 (교차로 제외) ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-10, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-8, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-6, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-2, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [0, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [2, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [6, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [8, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [10, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },

  // === 수평 도로 4열 (z = 12) - 최하단 (교차로 제외) ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-10, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-8, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-6, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [-2, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [0, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [2, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [6, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [8, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-straight.glb', position: [10, 0, 12], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1] },

  // === 교차로 16개 (4x4 교차점) ===
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-12, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-4, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [4, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [12, 0, -12], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-12, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-4, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [4, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [12, 0, -4], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-12, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-4, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [4, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [12, 0, 4], rotation: [0, 0, 0], scale: [1, 1, 1] },

  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-12, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [-4, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [4, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },
  { modelPath: '/models/kenney_city-kit-roads/Models/GLB%20format/road-crossing.glb', position: [12, 0, 12], rotation: [0, 0, 0], scale: [1, 1, 1] },
];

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

// 🚗 차량 배치 - 도로 위에 배치 (x = -12, -4, 4, 12 또는 z = -12, -4, 4, 12)
export const vehicles: ModelData[] = [
  // 최좌측 도로 위 (x = -12, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-12, 0, -10], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-12, 0, -2], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-12, 0, 8], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },

  // 중좌 도로 위 (x = -4, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-4, 0, -10], rotation: [0, Math.PI, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-4, 0, 2], rotation: [0, Math.PI, 0], scale: [0.6, 0.6, 0.6] },

  // 중상 도로 위 (z = -4, 수평 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-10, 0, -4], rotation: [0, Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [2, 0, -4], rotation: [0, -Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },

  // 중하 도로 위 (z = 4, 수평 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [-10, 0, 4], rotation: [0, Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [8, 0, 4], rotation: [0, -Math.PI / 2, 0], scale: [0.6, 0.6, 0.6] },

  // 최우측 도로 위 (x = 12, 수직 도로)
  { modelPath: '/models/kenney_car-kit/Models/GLB%20format/sedan.glb', position: [12, 0, -8], rotation: [0, 0, 0], scale: [0.6, 0.6, 0.6] },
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
  trees,
  vehicles,
  streetLights,
};
