import {
  Bed,
  Sofa,
  UtensilsCrossed,
  Monitor,
  Armchair,
  Box,
} from 'lucide-react';
import { FurnitureItem } from './types';

/**
 * 내 이삿짐 리스트
 * - 3D 모델 지원 항목만 포함
 * - 실제 크기(cm) 및 부피(CBM) 적용
 * - 부피 계산: (가로 × 세로 × 높이) ÷ 1,000,000 = CBM
 */
export const myFurnitureInventory: FurnitureItem[] = [
  // 퀸 침대: 150 × 200 × 80 = 2,400,000 cm³ = 2.40 CBM
  {
    id: '1',
    name: '퀸 침대',
    category: '침실',
    icon: Bed,
    color: '#EC4899',
    size: '2.40',
    status: 'take',
    placed: false,
    type: 'bed',
    width: 150,
    depth: 200,
    height: 80,
  },

  // 3인 소파: 200 × 90 × 85 = 1,530,000 cm³ = 1.53 CBM
  {
    id: '2',
    name: '3인 소파',
    category: '거실',
    icon: Sofa,
    color: '#3B82F6',
    size: '1.53',
    status: 'take',
    placed: false,
    type: 'sofa',
    width: 200,
    depth: 90,
    height: 85,
  },

  // 식탁 (4인용): 140 × 80 × 75 = 840,000 cm³ = 0.84 CBM
  {
    id: '3',
    name: '식탁 (4인용)',
    category: '주방',
    icon: UtensilsCrossed,
    color: '#14B8A6',
    size: '0.84',
    status: 'take',
    placed: false,
    type: 'table',
    width: 140,
    depth: 80,
    height: 75,
  },

  // 의자 4개: (50 × 50 × 90) × 4 = 900,000 cm³ = 0.90 CBM
  {
    id: '4',
    name: '의자 4개',
    category: '주방',
    icon: Armchair,
    color: '#F59E0B',
    size: '0.90',
    status: 'take',
    placed: false,
    type: 'chair',
    width: 50,
    depth: 50,
    height: 90,
  },

  // 냉장고 (양문형): 90 × 80 × 180 = 1,296,000 cm³ = 1.30 CBM
  {
    id: '5',
    name: '냉장고 (양문형)',
    category: '주방',
    icon: Box,
    color: '#3B82F6',
    size: '1.30',
    status: 'take',
    placed: false,
    type: 'wardrobe',
    width: 90,
    depth: 80,
    height: 180,
  },

  // TV 55인치 (스탠드): 130 × 30 × 90 = 351,000 cm³ = 0.35 CBM
  {
    id: '6',
    name: 'TV 55인치',
    category: '거실',
    icon: Monitor,
    color: '#8B5CF6',
    size: '0.35',
    status: 'take',
    placed: false,
    type: 'tv',
    width: 130,
    depth: 30,
    height: 90,
  },

  // 책상: 120 × 60 × 75 = 540,000 cm³ = 0.54 CBM
  {
    id: '7',
    name: '책상',
    category: '서재',
    icon: Box,
    color: '#6366F1',
    size: '0.54',
    status: 'take',
    placed: false,
    type: 'desk',
    width: 120,
    depth: 60,
    height: 75,
  },

  // 책장: 80 × 40 × 180 = 576,000 cm³ = 0.58 CBM
  {
    id: '8',
    name: '책장',
    category: '서재',
    icon: Box,
    color: '#64748B',
    size: '0.58',
    status: 'take',
    placed: false,
    type: 'shelf',
    width: 80,
    depth: 40,
    height: 180,
  },

  // 옷장 (3도어): 150 × 60 × 200 = 1,800,000 cm³ = 1.80 CBM
  {
    id: '9',
    name: '옷장 (3도어)',
    category: '침실',
    icon: Box,
    color: '#64748B',
    size: '1.80',
    status: 'take',
    placed: false,
    type: 'wardrobe',
    width: 150,
    depth: 60,
    height: 200,
  },

  // 세탁기: 60 × 60 × 85 = 306,000 cm³ = 0.31 CBM
  {
    id: '10',
    name: '세탁기',
    category: '주방',
    icon: Box,
    color: '#10B981',
    size: '0.31',
    status: 'take',
    placed: false,
    type: 'wardrobe',
    width: 60,
    depth: 60,
    height: 85,
  },
];

/**
 * 가구 라이브러리 (새 가구)
 * - 운반 제외 항목
 * - 실제 부피 적용
 */
export const furnitureLibrary = [
  // 킹 침대: 160 × 210 × 80 = 2,688,000 cm³ = 2.69 CBM
  {
    id: 'lib-1',
    name: '새 침대 (킹)',
    category: '침실',
    icon: Bed,
    color: '#EC4899',
    size: '2.69',
    type: 'bed',
    width: 160,
    depth: 210,
    height: 80,
  },

  // 새 식탁 (6인용): 160 × 85 × 75 = 1,020,000 cm³ = 1.02 CBM
  {
    id: 'lib-2',
    name: '새 식탁 (6인용)',
    category: '주방',
    icon: UtensilsCrossed,
    color: '#14B8A6',
    size: '1.02',
    type: 'table',
    width: 160,
    depth: 85,
    height: 75,
  },

  // 새 소파 (4인): 230 × 95 × 90 = 1,966,500 cm³ = 1.97 CBM
  {
    id: 'lib-3',
    name: '새 소파 (4인)',
    category: '거실',
    icon: Sofa,
    color: '#3B82F6',
    size: '1.97',
    type: 'sofa',
    width: 230,
    depth: 95,
    height: 90,
  },

  // 새 냉장고 (프리미엄): 95 × 85 × 190 = 1,535,250 cm³ = 1.54 CBM
  {
    id: 'lib-4',
    name: '새 냉장고 (프리미엄)',
    category: '주방',
    icon: Box,
    color: '#3B82F6',
    size: '1.54',
    type: 'wardrobe',
    width: 95,
    depth: 85,
    height: 190,
  },

  // TV 스탠드 (65인치): 150 × 35 × 100 = 525,000 cm³ = 0.53 CBM
  {
    id: 'lib-5',
    name: 'TV 스탠드 (65인치)',
    category: '거실',
    icon: Monitor,
    color: '#8B5CF6',
    size: '0.53',
    type: 'tv',
    width: 150,
    depth: 35,
    height: 100,
  },
];
