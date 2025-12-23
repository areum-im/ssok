import { useState, useEffect, useMemo, useRef } from 'react';
import { useEditorStore, Point2D, Room } from '@/store/editorStore';
import { detectClosedSpaces, isSamePolygon } from '../utils/closedSpaceDetection';

/**
 * 닫힌 공간 감지 및 관리 훅
 * 벽들이 형성하는 닫힌 공간을 자동으로 감지하고 방 생성을 지원합니다.
 */
export const useClosedSpaceDetection = () => {
    const { walls, rooms } = useEditorStore();
    const [highlightedSpaceIndex, setHighlightedSpaceIndex] = useState<number | null>(null);

    // 🆕 이전 값 추적 (무한 루프 방지)
    const prevWallsLength = useRef(walls.length);
    const prevRoomsLength = useRef(rooms.length);

    // 🆕 useMemo로 계산 (의존성이 실제로 변경될 때만 재계산)
    const detectedSpaces = useMemo(() => {
        // 길이가 변경되지 않았으면 재계산 안 함
        if (walls.length === prevWallsLength.current && rooms.length === prevRoomsLength.current) {
            return [];
        }

        prevWallsLength.current = walls.length;
        prevRoomsLength.current = rooms.length;

        console.log(`\n🔍 [useClosedSpaceDetection] 닫힌 공간 재계산`);
        console.log(`  - 벽 개수: ${walls.length}, 방 개수: ${rooms.length}`);

        const spaces = detectClosedSpaces(walls);

        console.log(`  - 감지된 전체 공간: ${spaces.length}개`);

        // 이미 방으로 생성된 공간 제외
        const newSpaces = spaces.filter((space, idx) => {
            // 1. 기존 방과 같은 공간인지 확인
            const isExistingRoom = rooms.some(room => {
                const same = isSamePolygon(space, room.points);
                if (same) {
                    console.log(`  ❌ 공간 ${idx + 1} 제외: 방 "${room.name}"과 동일`);
                }
                return same;
            });

            if (isExistingRoom) return false;

            // 2. 🆕 이 공간을 둘러싼 벽들이 모두 roomId를 가지고 있는지 확인
            const EPSILON = 2;
            const spaceEdges = space.map((p, i) => ({
                start: p,
                end: space[(i + 1) % space.length]
            }));

            const allEdgesHaveRoomId = spaceEdges.every(edge => {
                // 이 변과 일치하는 벽을 찾기
                const matchingWall = walls.find(wall => {
                    const sameEdge =
                        (Math.abs(wall.start.x - edge.start.x) < EPSILON &&
                            Math.abs(wall.start.y - edge.start.y) < EPSILON &&
                            Math.abs(wall.end.x - edge.end.x) < EPSILON &&
                            Math.abs(wall.end.y - edge.end.y) < EPSILON) ||
                        (Math.abs(wall.start.x - edge.end.x) < EPSILON &&
                            Math.abs(wall.start.y - edge.end.y) < EPSILON &&
                            Math.abs(wall.end.x - edge.start.x) < EPSILON &&
                            Math.abs(wall.end.y - edge.start.y) < EPSILON);
                    return sameEdge;
                });

                return matchingWall?.roomId !== undefined;
            });

            if (allEdgesHaveRoomId) {
                console.log(`  ❌ 공간 ${idx + 1} 제외: 모든 벽이 이미 방에 속함`);
                return false;
            }

            console.log(`  ✅ 공간 ${idx + 1} 유지: 새로운 공간 (${space.length}개 점)`);
            return true;
        });

        console.log(`  📊 결과: ${newSpaces.length}개 공간 유지\n`);
        return newSpaces;
    }, [walls.length, rooms.length]); // 개수만 추적

    // 하이라이트 초기화
    useEffect(() => {
        if (highlightedSpaceIndex !== null && highlightedSpaceIndex >= detectedSpaces.length) {
            setHighlightedSpaceIndex(null);
        }
    }, [detectedSpaces.length, highlightedSpaceIndex]);

    /**
     * 특정 공간을 방으로 생성 (Option A: 간단한 삭제만)
     */
    const createRoomFromSpace = (spaceIndex: number) => {
        if (spaceIndex < 0 || spaceIndex >= detectedSpaces.length) return;

        const space = detectedSpaces[spaceIndex];
        const { addRoom, saveHistory, updateWall, deleteRoom } = useEditorStore.getState();

        const newRoom: Room = {
            id: `room-${Date.now()}`,
            name: `방 ${rooms.length + 1}`,
            points: space,
            color: 'rgba(96, 165, 250, 0.2)',
        };

        console.log(`\n🏗️ [Option A] 방 생성: "${newRoom.name}"`);

        // 1. 새 방 추가
        addRoom(newRoom);

        // 2. 방을 형성하는 벽들에 roomId 설정
        const EPSILON = 2;
        walls.forEach(wall => {
            const startInSpace = space.some(p =>
                Math.abs(p.x - wall.start.x) < EPSILON && Math.abs(p.y - wall.start.y) < EPSILON
            );
            const endInSpace = space.some(p =>
                Math.abs(p.x - wall.end.x) < EPSILON && Math.abs(p.y - wall.end.y) < EPSILON
            );

            if (startInSpace && endInSpace) {
                updateWall(wall.id, { roomId: newRoom.id });
            }
        });

        // 3. ✅ Option A: 겹치는 방 찾아서 삭제만 하기
        const newRoomCenter = {
            x: space.reduce((sum, p) => sum + p.x, 0) / space.length,
            y: space.reduce((sum, p) => sum + p.y, 0) / space.length
        };

        let deletedCount = 0;
        rooms.forEach(room => {
            if (room.id === newRoom.id) return;

            // Point-in-polygon 체크
            let inside = false;
            for (let i = 0, j = room.points.length - 1; i < room.points.length; j = i++) {
                const xi = room.points[i].x, yi = room.points[i].y;
                const xj = room.points[j].x, yj = room.points[j].y;
                const intersect = ((yi > newRoomCenter.y) !== (yj > newRoomCenter.y))
                    && (newRoomCenter.x < (xj - xi) * (newRoomCenter.y - yi) / (yj - yi) + xi);
                if (intersect) inside = !inside;
            }

            if (inside) {
                console.log(`  ⚠️ "${room.name}"과 겹침 → 삭제`);
                deleteRoom(room.id);
                deletedCount++;
            }
        });

        if (deletedCount > 0) {
            console.log(`  ✅ ${deletedCount}개 방 삭제 완료`);
            console.log(`  💡 나머지 공간은 더블클릭으로 생성하세요!`);
        }

        saveHistory();
        console.log('✅ 방 생성 완료:', newRoom.id);

        // 생성된 공간은 목록에서 제거됨 (useEffect에서 자동 처리)
        setHighlightedSpaceIndex(null);
    };

    /**
     * 마우스 위치에서 가장 가까운 닫힌 공간 찾기
     */
    const findSpaceAtPoint = (x: number, y: number): number | null => {
        for (let i = 0; i < detectedSpaces.length; i++) {
            const space = detectedSpaces[i];

            // 점이 다각형 내부에 있는지 확인
            let inside = false;
            for (let j = 0, k = space.length - 1; j < space.length; k = j++) {
                const xi = space[j].x, yi = space[j].y;
                const xk = space[k].x, yk = space[k].y;

                const intersect = ((yi > y) !== (yk > y))
                    && (x < (xk - xi) * (y - yi) / (yk - yi) + xi);
                if (intersect) inside = !inside;
            }

            if (inside) return i;
        }
        return null;
    };

    return {
        detectedSpaces,
        highlightedSpaceIndex,
        setHighlightedSpaceIndex,
        createRoomFromSpace,
        findSpaceAtPoint,
    };
};
