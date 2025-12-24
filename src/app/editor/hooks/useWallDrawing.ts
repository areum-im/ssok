import { useState } from 'react';
import { Point2D, Wall, Room, useEditorStore } from '@/store/editorStore';
import { isSameWall } from '../utils/wallDeduplication';
import { reconcileRooms } from '../utils/roomReconciliation';

/**
 * 벽 그리기 및 편집 훅
 * - 벽 그리기 모드
 * - 벽 이동 및 크기 조절
 * - 벽 스냅 기능
 */
export const useWallDrawing = () => {
    const {
        walls,
        addWall,
        updateWall,
        deleteWall,
        saveHistory,
    } = useEditorStore();

    // 벽 그리기용 임시 상태
    const [tempWallPoint, setTempWallPoint] = useState<Point2D | null>(null);
    const [tempWallEnd, setTempWallEnd] = useState<Point2D | null>(null);

    // 벽 이동용 상태
    const [isMovingWall, setIsMovingWall] = useState(false);
    const [movingWallId, setMovingWallId] = useState<string | null>(null);
    const [lastMousePos, setLastMousePos] = useState<Point2D | null>(null);
    const [draggingConnections, setDraggingConnections] = useState<{
        start: { wallId: string; pointType: 'start' | 'end' }[];
        end: { wallId: string; pointType: 'start' | 'end' }[];
        mid: { wallId: string; pointType: 'start' | 'end' }[];
    }>({ start: [], end: [], mid: [] });

    // 벽 길이 조절용 상태
    const [isResizingWall, setIsResizingWall] = useState(false);
    const [connectedWalls, setConnectedWalls] = useState<{ wallId: string; pointType: 'start' | 'end' }[]>([]);

    /**
     * 벽 끝점 스냅 (기존 벽의 끝점에 자석처럼 붙이기)
     */
    const snapToWallEndpoint = (x: number, y: number, threshold: number = 25): Point2D => {
        for (const wall of walls) {
            if (Math.abs(x - wall.start.x) < threshold && Math.abs(y - wall.start.y) < threshold) {
                return wall.start;
            }
            if (Math.abs(x - wall.end.x) < threshold && Math.abs(y - wall.end.y) < threshold) {
                return wall.end;
            }
        }
        return { x, y };
    };

    /**
     * 벽 선분 스냅 (벽 중간에 붙이기 - Split)
     */
    const snapToWallSegment = (
        x: number,
        y: number,
        threshold: number = 25
    ): { point: Point2D; shouldSplit: boolean; targetWall?: Wall } => {
        for (const wall of walls) {
            const A = x - wall.start.x;
            const B = y - wall.start.y;
            const C = wall.end.x - wall.start.x;
            const D = wall.end.y - wall.start.y;
            const dot = A * C + B * D;
            const len_sq = C * C + D * D;
            let param = -1;
            if (len_sq !== 0) param = dot / len_sq;

            const MARGIN = 0.05;
            if (param > MARGIN && param < 1 - MARGIN) {
                const xx = wall.start.x + param * C;
                const yy = wall.start.y + param * D;
                const dist = Math.sqrt(Math.pow(x - xx, 2) + Math.pow(y - yy, 2));

                if (dist < threshold) {
                    return {
                        point: { x: xx, y: yy },
                        shouldSplit: true,
                        targetWall: wall,
                    };
                }
            }
        }
        return { point: { x, y }, shouldSplit: false };
    };

    /**
     * 축 스냅 (수평/수직 정렬)
     */
    const snapToAxis = (x: number, y: number, referencePoint: Point2D | null, threshold: number = 25): Point2D => {
        if (!referencePoint) return { x, y };

        let snappedX = x;
        let snappedY = y;

        if (Math.abs(x - referencePoint.x) < threshold) snappedX = referencePoint.x;
        if (Math.abs(y - referencePoint.y) < threshold) snappedY = referencePoint.y;

        return { x: snappedX, y: snappedY };
    };

    /**
     * 각도 스냅 (45도 단위)
     */
    const snapToAngle = (x: number, y: number, referencePoint: Point2D): Point2D => {
        const dx = x - referencePoint.x;
        const dy = y - referencePoint.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        const snappedAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);

        return {
            x: referencePoint.x + Math.cos(snappedAngle) * dist,
            y: referencePoint.y + Math.sin(snappedAngle) * dist,
        };
    };

    /**
     * 축 스냅된 선과 벽의 교차점 찾기
     * 첫 번째 점에서 수직/수평으로 그은 선이 벽과 만나는 지점을 반환
     */
    const snapToWallWithAxisConstraint = (
        x: number,
        y: number,
        referencePoint: Point2D,
        threshold: number = 25
    ): { point: Point2D; shouldSplit: boolean; targetWall?: Wall } => {
        // 먼저 축 스냅 적용 (수직 또는 수평)
        const axisSnapped = snapToAxis(x, y, referencePoint, threshold);

        // 축 스냅된 선의 방향 결정
        const isVertical = Math.abs(axisSnapped.x - referencePoint.x) < 1;
        const isHorizontal = Math.abs(axisSnapped.y - referencePoint.y) < 1;

        if (!isVertical && !isHorizontal) {
            // 축 스냅이 적용되지 않은 경우, 일반 벽 스냅 사용
            return { point: axisSnapped, shouldSplit: false };
        }

        // 축 스냅된 선과 각 벽의 교차점 찾기
        for (const wall of walls) {
            let intersectionPoint: Point2D | null = null;

            if (isVertical) {
                // 수직선: x = referencePoint.x
                const x1 = wall.start.x;
                const y1 = wall.start.y;
                const x2 = wall.end.x;
                const y2 = wall.end.y;

                // 벽이 수직선과 교차하는지 확인
                if ((x1 <= referencePoint.x && referencePoint.x <= x2) ||
                    (x2 <= referencePoint.x && referencePoint.x <= x1)) {
                    // 교차점의 y 좌표 계산
                    if (Math.abs(x2 - x1) > 0.1) {
                        const t = (referencePoint.x - x1) / (x2 - x1);
                        const intersectY = y1 + t * (y2 - y1);
                        intersectionPoint = { x: referencePoint.x, y: intersectY };
                    }
                }
            } else if (isHorizontal) {
                // 수평선: y = referencePoint.y
                const x1 = wall.start.x;
                const y1 = wall.start.y;
                const x2 = wall.end.x;
                const y2 = wall.end.y;

                // 벽이 수평선과 교차하는지 확인
                if ((y1 <= referencePoint.y && referencePoint.y <= y2) ||
                    (y2 <= referencePoint.y && referencePoint.y <= y1)) {
                    // 교차점의 x 좌표 계산
                    if (Math.abs(y2 - y1) > 0.1) {
                        const t = (referencePoint.y - y1) / (y2 - y1);
                        const intersectX = x1 + t * (x2 - x1);
                        intersectionPoint = { x: intersectX, y: referencePoint.y };
                    }
                }
            }

            // 교차점이 있고, 마우스 위치와 가까운 경우
            if (intersectionPoint) {
                const dist = Math.sqrt(
                    Math.pow(x - intersectionPoint.x, 2) +
                    Math.pow(y - intersectionPoint.y, 2)
                );

                if (dist < threshold * 3) { // 더 넓은 범위에서 감지
                    // 교차점이 벽의 중간 부분인지 확인 (끝점 제외)
                    const MARGIN = 0.05;
                    const wallLength = Math.sqrt(
                        Math.pow(wall.end.x - wall.start.x, 2) +
                        Math.pow(wall.end.y - wall.start.y, 2)
                    );
                    const distFromStart = Math.sqrt(
                        Math.pow(intersectionPoint.x - wall.start.x, 2) +
                        Math.pow(intersectionPoint.y - wall.start.y, 2)
                    );
                    const param = distFromStart / wallLength;

                    if (param > MARGIN && param < 1 - MARGIN) {
                        return {
                            point: intersectionPoint,
                            shouldSplit: true,
                            targetWall: wall,
                        };
                    }
                }
            }
        }

        // 교차점을 찾지 못한 경우 축 스냅된 위치 반환
        return { point: axisSnapped, shouldSplit: false };
    };

    /**
     * 연결된 벽 찾기 (topology)
     */
    const findConnectedWalls = (wall: Wall) => {
        const connStart: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const connEnd: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const connMid: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const EPSILON = 1;

        walls.forEach(w => {
            if (w.id === wall.id) return;

            // Start점에 붙은 벽
            if (Math.abs(w.start.x - wall.start.x) < EPSILON && Math.abs(w.start.y - wall.start.y) < EPSILON) {
                connStart.push({ wallId: w.id, pointType: 'start' });
            }
            if (Math.abs(w.end.x - wall.start.x) < EPSILON && Math.abs(w.end.y - wall.start.y) < EPSILON) {
                connStart.push({ wallId: w.id, pointType: 'end' });
            }

            // End점에 붙은 벽
            if (Math.abs(w.start.x - wall.end.x) < EPSILON && Math.abs(w.start.y - wall.end.y) < EPSILON) {
                connEnd.push({ wallId: w.id, pointType: 'start' });
            }
            if (Math.abs(w.end.x - wall.end.x) < EPSILON && Math.abs(w.end.y - wall.end.y) < EPSILON) {
                connEnd.push({ wallId: w.id, pointType: 'end' });
            }

            // T자 연결 체크 (벽 중간에 붙은 경우)
            const isAlreadyConnected =
                connStart.some(c => c.wallId === w.id) ||
                connEnd.some(c => c.wallId === w.id);

            if (!isAlreadyConnected) {
                const checkPointOnSegment = (pt: Point2D) => {
                    const APx = pt.x - wall.start.x;
                    const APy = pt.y - wall.start.y;
                    const ABx = wall.end.x - wall.start.x;
                    const ABy = wall.end.y - wall.start.y;

                    const dot = APx * ABx + APy * ABy;
                    const len_sq = ABx * ABx + ABy * ABy;
                    let param = -1;
                    if (len_sq !== 0) param = dot / len_sq;

                    if (param > 0 + EPSILON && param < 1 - EPSILON) {
                        const xx = wall.start.x + param * ABx;
                        const yy = wall.start.y + param * ABy;
                        const dist = Math.sqrt(Math.pow(pt.x - xx, 2) + Math.pow(pt.y - yy, 2));
                        return dist < EPSILON;
                    }
                    return false;
                };

                if (checkPointOnSegment(w.start)) {
                    connMid.push({ wallId: w.id, pointType: 'start' });
                }
                if (checkPointOnSegment(w.end)) {
                    connMid.push({ wallId: w.id, pointType: 'end' });
                }
            }
        });

        return { start: connStart, end: connEnd, mid: connMid };
    };

    /**
     * 벽 생성
     */
    const createWall = (start: Point2D, end: Point2D): boolean => {
        const newWall: Wall = {
            id: `wall-${Date.now()}`,
            start,
            end,
            thickness: 15,
        };

        // 중복 벽 체크
        const isDuplicate = walls.some(existingWall => isSameWall(existingWall, newWall));

        if (isDuplicate) {
            console.log('🔄 중복 벽 감지 - 추가하지 않음:', { start: newWall.start, end: newWall.end });
            alert('이미 같은 위치에 벽이 있습니다!');
            return false;
        }

        // 벽 추가
        addWall(newWall);

        // 🆕 전역 방 동기화 (Reconciliation)
        const { rooms, deleteRoom, addRoom, updateWall } = useEditorStore.getState();

        // 전체 벽 리스트 구성 (방금 추가된 벽 포함)
        // note: addWall called above already added it to store?
        // useEditorStore.getState().walls will contain the new wall because addWall is sync (usually).
        // Let's verify: addWall(newWall) is called on line 207.
        const currentWalls = useEditorStore.getState().walls;

        console.log(`🔄 방 동기화 시작 (벽 ${currentWalls.length}개)...`);

        const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, rooms);

        // 1. 방 삭제
        if (roomsToDelete.length > 0) {
            console.log(`🗑️ 방 삭제: ${roomsToDelete.length}개`);
            roomsToDelete.forEach((roomId: string) => deleteRoom(roomId));
        }

        // 2. 방 생성
        if (roomsToCreate.length > 0) {
            console.log(`🏗️ 방 생성: ${roomsToCreate.length}개`);
            roomsToCreate.forEach((room: Room) => addRoom(room));
        }

        // 3. 방 업데이트 (형상 변경 등)
        if (roomsToUpdate && roomsToUpdate.length > 0) {
            console.log(`🔄 방 업데이트: ${roomsToUpdate.length}개`);
            useEditorStore.setState(state => ({
                rooms: state.rooms.map(r => {
                    const updated = roomsToUpdate.find(u => u.id === r.id);
                    return updated ? updated : r;
                })
            }));
        }

        // 4. 벽 roomId 업데이트
        if (wallUpdates.length > 0) {
            console.log(`🔧 벽 roomId 업데이트: ${wallUpdates.length}개`);
            // Batch update might be better but we do loop for now
            wallUpdates.forEach(({ wallId, roomId }: { wallId: string; roomId: string }) => {
                updateWall(wallId, { roomId });
            });
        }

        console.log(`✅ 방 동기화 완료`);

        saveHistory();
        return true;
    };

    return {
        // State
        tempWallPoint,
        setTempWallPoint,
        tempWallEnd,
        setTempWallEnd,
        isMovingWall,
        setIsMovingWall,
        movingWallId,
        setMovingWallId,
        lastMousePos,
        setLastMousePos,
        draggingConnections,
        setDraggingConnections,
        isResizingWall,
        setIsResizingWall,
        connectedWalls,
        setConnectedWalls,

        // Utilities
        snapToWallEndpoint,
        snapToWallSegment,
        snapToWallWithAxisConstraint,
        snapToAxis,
        snapToAngle,
        findConnectedWalls,
        createWall,
    };
};
