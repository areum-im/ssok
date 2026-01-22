import { useState } from 'react';
import { Point2D, Room, useEditorStore } from '@/store/editorStore';

/**
 * 방 그리기 및 편집 훅
 * - 사각형 드래그 모드
 * - 다각형 그리기 모드
 * - 방 크기 조절
 */
export const useRoomDrawing = () => {
    const {
        rooms,
        addRoom,
        saveHistory,
    } = useEditorStore();

    // 방 그리기용 드래그 상태 (사각형)
    const [isDraggingRoom, setIsDraggingRoom] = useState(false);
    const [roomStartPoint, setRoomStartPoint] = useState<Point2D | null>(null);
    const [roomEndPoint, setRoomEndPoint] = useState<Point2D | null>(null);

    // 다각형 방 그리기 상태
    const [isPolygonMode, setIsPolygonMode] = useState(false);
    const [polygonPoints, setPolygonPoints] = useState<Point2D[]>([]);

    // 방 크기 조절용 상태
    const [isResizingRoom, setIsResizingRoom] = useState(false);
    const [resizingRoomId, setResizingRoomId] = useState<string | null>(null);
    const [resizingPointIndex, setResizingPointIndex] = useState<number | null>(null);

    /**
     * 방의 꼭짓점 근처를 클릭했는지 확인
     */
    const findNearestRoomVertex = (
        x: number,
        y: number,
        selectedId: string | null,
        threshold: number = 15
    ): { roomId: string; pointIndex: number } | null => {
        if (!selectedId) return null;

        const selectedRoom = rooms.find(r => r.id === selectedId);
        if (!selectedRoom) return null;

        for (let i = 0; i < selectedRoom.points.length; i++) {
            const point = selectedRoom.points[i];
            const distance = Math.sqrt(
                Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2)
            );

            if (distance <= threshold) {
                return { roomId: selectedRoom.id, pointIndex: i };
            }
        }
        return null;
    };

    /**
     * 다각형 점 스냅 (시작점 닫기 + 축 정렬)
     */
    const snapPolygonPoint = (x: number, y: number, threshold: number = 15): Point2D => {
        let snappedX = x;
        let snappedY = y;
        let isSnapped = false;

        // 1. 시작점 스냅 (닫기 위해)
        if (polygonPoints.length > 2) {
            const startPoint = polygonPoints[0];
            if (Math.abs(x - startPoint.x) < threshold && Math.abs(y - startPoint.y) < threshold) {
                snappedX = startPoint.x;
                snappedY = startPoint.y;
                isSnapped = true;
            }
        }

        // 2. 축 스냅 (직선 그리기) - 시작점 스냅이 안 되었을 때만
        if (!isSnapped && polygonPoints.length > 0) {
            const lastPoint = polygonPoints[polygonPoints.length - 1];
            if (Math.abs(x - lastPoint.x) < threshold) {
                snappedX = lastPoint.x;
            }
            if (Math.abs(y - lastPoint.y) < threshold) {
                snappedY = lastPoint.y;
            }
        }

        return { x: snappedX, y: snappedY };
    };

    /**
     * 다각형 닫기 체크
     */
    const shouldClosePolygon = (point: Point2D, threshold: number = 5): boolean => {
        if (polygonPoints.length < 3) return false;

        const startPoint = polygonPoints[0];
        const dist = Math.sqrt(
            Math.pow(point.x - startPoint.x, 2) + Math.pow(point.y - startPoint.y, 2)
        );

        return dist < threshold;
    };

    /**
     * 사각형 방 생성
     */
    const createRectangleRoom = (start: Point2D, end: Point2D): Room | null => {
        const width = Math.abs(end.x - start.x);
        const height = Math.abs(end.y - start.y);

        // 최소 크기 체크
        if (width <= 20 || height <= 20) {
            return null;
        }

        const minX = Math.min(start.x, end.x);
        const maxX = Math.max(start.x, end.x);
        const minY = Math.min(start.y, end.y);
        const maxY = Math.max(start.y, end.y);

        const newRoom: Room = {
            id: `room-${Date.now()}`,
            name: `방 ${rooms.length + 1}`,
            points: [
                { x: minX, y: minY },
                { x: maxX, y: minY },
                { x: maxX, y: maxY },
                { x: minX, y: maxY },
            ],
            color: 'rgba(96, 165, 250, 0.2)',
        };

        addRoom(newRoom);
        return newRoom;
    };

    // Point-in-polygon helper function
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

    /**
     * 다각형 방 생성
     */
    const createPolygonRoom = (points: Point2D[]): Room | null => {
        if (points.length < 3) return null;

        const newRoom: Room = {
            id: `room-${Date.now()}`,
            name: `방 ${rooms.length + 1}`,
            points,
            color: 'rgba(96, 165, 250, 0.2)',
        };

        addRoom(newRoom);
        // saveHistory는 벽 추가 후 호출됨
        return newRoom;
    };

    return {
        // State
        isDraggingRoom,
        setIsDraggingRoom,
        roomStartPoint,
        setRoomStartPoint,
        roomEndPoint,
        setRoomEndPoint,
        isPolygonMode,
        setIsPolygonMode,
        polygonPoints,
        setPolygonPoints,
        isResizingRoom,
        setIsResizingRoom,
        resizingRoomId,
        setResizingRoomId,
        resizingPointIndex,
        setResizingPointIndex,

        // Utilities
        findNearestRoomVertex,
        snapPolygonPoint,
        shouldClosePolygon,
        createRectangleRoom,
        createPolygonRoom,
    };
};
