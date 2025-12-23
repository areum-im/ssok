import { Wall, Room, Point2D } from '@/store/editorStore';
import { detectClosedSpaces } from './closedSpaceDetection';

// calculatePolygonArea 함수 (로컬 복사)
function calculatePolygonArea(points: Point2D[]): number {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return area / 2;
}


/**
 * 방 자동 분할 유틸리티
 * 벽이 추가될 때 기존 방을 자동으로 분할합니다.
 */

/**
 * 선분이 다각형을 가로지르는지 확인
 */
function doesLineIntersectPolygon(
    lineStart: Point2D,
    lineEnd: Point2D,
    polygon: Point2D[]
): boolean {
    // 선분의 양 끝점이 다각형 내부에 있는지 확인
    const startInside = isPointInPolygon(lineStart, polygon);
    const endInside = isPointInPolygon(lineEnd, polygon);

    // 한 점은 안에, 한 점은 밖에 있으면 가로지름
    if (startInside !== endInside) return true;

    // 둘 다 안에 있으면 가로지를 가능성 있음
    if (startInside && endInside) {
        // 선분이 다각형의 변과 교차하는지 확인
        for (let i = 0; i < polygon.length; i++) {
            const p1 = polygon[i];
            const p2 = polygon[(i + 1) % polygon.length];

            if (doLinesIntersect(lineStart, lineEnd, p1, p2)) {
                return true;
            }
        }
    }

    return false;
}

/**
 * 점이 다각형 내부에 있는지 확인 (Ray casting algorithm)
 */
function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].y;
        const xj = polygon[j].x, yj = polygon[j].y;

        const intersect = ((yi > point.y) !== (yj > point.y))
            && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

/**
 * 두 선분이 교차하는지 확인
 */
function doLinesIntersect(
    p1: Point2D,
    p2: Point2D,
    p3: Point2D,
    p4: Point2D
): boolean {
    const EPSILON = 0.001;

    const d1 = direction(p3, p4, p1);
    const d2 = direction(p3, p4, p2);
    const d3 = direction(p1, p2, p3);
    const d4 = direction(p1, p2, p4);

    if (((d1 > EPSILON && d2 < -EPSILON) || (d1 < -EPSILON && d2 > EPSILON)) &&
        ((d3 > EPSILON && d4 < -EPSILON) || (d3 < -EPSILON && d4 > EPSILON))) {
        return true;
    }

    // 끝점이 선분 위에 있는 경우
    if (Math.abs(d1) < EPSILON && onSegment(p3, p1, p4)) return true;
    if (Math.abs(d2) < EPSILON && onSegment(p3, p2, p4)) return true;
    if (Math.abs(d3) < EPSILON && onSegment(p1, p3, p2)) return true;
    if (Math.abs(d4) < EPSILON && onSegment(p1, p4, p2)) return true;

    return false;
}

/**
 * 외적을 이용한 방향 계산
 */
function direction(p1: Point2D, p2: Point2D, p3: Point2D): number {
    return (p3.x - p1.x) * (p2.y - p1.y) - (p2.x - p1.x) * (p3.y - p1.y);
}

/**
 * 점이 선분 위에 있는지 확인
 */
function onSegment(p1: Point2D, p2: Point2D, p3: Point2D): boolean {
    return p2.x <= Math.max(p1.x, p3.x) && p2.x >= Math.min(p1.x, p3.x) &&
        p2.y <= Math.max(p1.y, p3.y) && p2.y >= Math.min(p1.y, p3.y);
}

/**
 * 새 벽이 추가될 때 영향받는 방들을 찾고 자동으로 분할
 */
export function autoSplitRooms(
    newWall: Wall,
    allWalls: Wall[],
    rooms: Room[]
): {
    roomsToDelete: string[];
    roomsToCreate: Room[];
    wallUpdates: { wallId: string; roomId: string }[];
} {
    const roomsToDelete: string[] = [];
    const roomsToCreate: Room[] = [];
    const wallUpdates: { wallId: string; roomId: string }[] = [];

    // 🆕 새 벽이 가로지르거나 속한 방 찾기
    const affectedRooms = rooms.filter(room => {
        // 1. 새 벽이 방을 가로지르는지 확인
        if (doesLineIntersectPolygon(newWall.start, newWall.end, room.points)) {
            return true;
        }

        // 2. 새 벽의 양 끝점이 방의 꼭짓점인지 확인 (방 내부 분할)
        const EPSILON = 2;
        const startOnRoom = room.points.some(p =>
            Math.abs(p.x - newWall.start.x) < EPSILON && Math.abs(p.y - newWall.start.y) < EPSILON
        );
        const endOnRoom = room.points.some(p =>
            Math.abs(p.x - newWall.end.x) < EPSILON && Math.abs(p.y - newWall.end.y) < EPSILON
        );

        // 양 끝점이 모두 방의 꼭짓점이면 방을 분할하는 벽
        if (startOnRoom && endOnRoom) {
            console.log(`🔪 방 "${room.name}" 분할 감지: 새 벽이 방 내부를 가로지름`);
            return true;
        }

        return false;
    });

    console.log(`📍 영향받는 방: ${affectedRooms.length}개`, affectedRooms.map(r => r.name));

    if (affectedRooms.length === 0) {
        return { roomsToDelete, roomsToCreate, wallUpdates };
    }

    // 영향받는 각 방에 대해 처리
    affectedRooms.forEach(room => {
        console.log(`\n🎯 방 "${room.name}" (ID: ${room.id}) 처리 시작`);
        console.log(`  - 방 면적: ${Math.abs(calculatePolygonArea(room.points)).toFixed(2)}m²`);
        console.log(`  - 방 점 개수: ${room.points.length}`);

        roomsToDelete.push(room.id);
        console.log(`  ✅ 삭제 목록에 추가됨`);

        // 🆕 전체 벽 + 새 벽으로 닫힌 공간 재탐지
        // ⚠️ 중요: 방의 벽만 사용하면 안 됨! 전체 벽을 사용해야 정확한 분할 가능
        const allWallsIncludingNew = [...allWalls, newWall];

        console.log('🔍 방 분할 디버그:', {
            roomId: room.id,
            roomName: room.name,
            totalWalls: allWallsIncludingNew.length,
            newWall: { start: newWall.start, end: newWall.end }
        });

        // 닫힌 공간 감지
        const newSpaces = detectClosedSpaces(allWallsIncludingNew);

        console.log(`📊 감지된 공간 개수: ${newSpaces.length}`);
        newSpaces.forEach((space, idx) => {
            console.log(`  공간 ${idx + 1}: ${space.length}개 점`);
        });

        // 🆕 이미 방으로 생성된 공간 제외
        const { isSamePolygon } = require('./closedSpaceDetection');
        const filteredSpaces = newSpaces.filter(space => {
            // 삭제될 방 제외하고 다른 방들과 비교
            const isExistingRoom = rooms.some(existingRoom => {
                if (roomsToDelete.includes(existingRoom.id)) return false;
                return isSamePolygon(space, existingRoom.points);
            });
            return !isExistingRoom;
        });

        console.log(`✅ 필터링 후 공간 개수: ${filteredSpaces.length} (${newSpaces.length - filteredSpaces.length}개 제외)`);

        // 각 닫힌 공간을 새 방으로 생성
        filteredSpaces.forEach((space, index) => {
            if (space.length >= 3) {
                // 🆕 원래 방 이름에서 기본 이름 추출 (예: "방 1 1" -> "방 1")
                const baseNameMatch = room.name.match(/^(.+?)\s+\d+$/);
                const baseName = baseNameMatch ? baseNameMatch[1] : room.name;

                const newRoom: Room = {
                    id: `room-${Date.now()}-${index}-${Math.random()}`,
                    name: `${baseName} ${index + 1}`,
                    points: space,
                    color: room.color || 'rgba(96, 165, 250, 0.2)',
                };
                roomsToCreate.push(newRoom);

                // 🆕 이 공간을 형성하는 벽들 찾아서 roomId 업데이트
                const EPSILON = 2;
                allWallsIncludingNew.forEach(wall => {
                    const startInSpace = space.some(p =>
                        Math.abs(p.x - wall.start.x) < EPSILON && Math.abs(p.y - wall.start.y) < EPSILON
                    );
                    const endInSpace = space.some(p =>
                        Math.abs(p.x - wall.end.x) < EPSILON && Math.abs(p.y - wall.end.y) < EPSILON
                    );

                    if (startInSpace && endInSpace) {
                        wallUpdates.push({ wallId: wall.id, roomId: newRoom.id });
                    }
                });
            }
        });
    });

    return { roomsToDelete, roomsToCreate, wallUpdates };
}
