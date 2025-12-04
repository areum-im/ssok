import { Move, Minus, Square, DoorOpen, RectangleHorizontal } from 'lucide-react';
import { ToolItem } from './types';

/**
 * 도면 그리기 도구 목록
 */
export const drawingTools: ToolItem[] = [
  { id: 'select', name: '선택', icon: Move, color: '#64748B' },
  { id: 'wall', name: '벽 그리기', icon: Minus, color: '#1E293B' },
  { id: 'room', name: '방 그리기', icon: Square, color: '#6366F1' },
  { id: 'door', name: '문', icon: DoorOpen, color: '#10B981' },
  { id: 'window', name: '창문', icon: RectangleHorizontal, color: '#3B82F6' },
];
