import { useEditorStore, Room, Point2D } from '@/store/editorStore';

/**
 * 방 생성 시 기존 방과의 겹침을 처리하는 유틸리티
 */
export function handleRoomOverlap(newRoom: Room, existingRooms: Room[]): {
    roomsToDelete: string[];
    roomsToCreate: Room[];
} {
    const roomsToDelete: string[] = [];
    const roomsToCreate: Room[] = [];

    // 새 방의 중심점 계산
    const newRoomCenter = {
        x: newRoom.points.reduce((sum, p) => sum + p.x, 0) / newRoom.points.length,
        y: newRoom.points.reduce((sum, p) => sum + p.y, 0) / newRoom.points.length
    };

    console.log(`\n🔍 방 겹침 처리: "${newRoom.name}"`);
    console.log(`  중심점: (${newRoomCenter.x.toFixed(1)}, ${newRoomCenter.y.toFixed(1)})`);

    // 새 방의 중심이 기존 방 내부에 있는지 확인
    existingRooms.forEach(room => {
        if (room.id === newRoom.id) return;

        const isInside = isPointInPolygon(newRoomCenter, room.points);

        if (isInside) {
            console.log(`  ⚠️ "${room.name}" 내부에 생성됨 → 삭제 예정`);
            roomsToDelete.push(room.id);
        }
    });

    return { roomsToDelete, roomsToCreate };
}

/**
 * Point-in-polygon 테스트 (Ray casting algorithm)
 */
function isPointInPolygon(point: { x: number; y: number }, polygon: { x: number; y: number }[]): boolean {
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
