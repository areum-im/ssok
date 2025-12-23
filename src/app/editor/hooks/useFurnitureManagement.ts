import { useState } from 'react';
import { Point2D, Furniture, useEditorStore } from '@/store/editorStore';

/**
 * 가구 배치 및 관리 훅
 * - 드래그 앤 드롭
 * - 가구 이동
 * - 가구 회전
 */
export const useFurnitureManagement = () => {
    const {
        furniture,
        addFurniture,
        updateFurniture,
        deleteFurniture,
        saveHistory,
    } = useEditorStore();

    // 가구 이동용 상태
    const [isDraggingFurniture, setIsDraggingFurniture] = useState(false);
    const [dragOffset, setDragOffset] = useState<Point2D>({ x: 0, y: 0 });

    /**
     * 가구 클릭 감지
     */
    const findClickedFurniture = (x: number, y: number): Furniture | null => {
        return furniture.slice().reverse().find(item => {
            const halfWidth = item.width / 2;
            const halfDepth = item.depth / 2;
            return (
                x >= item.position.x - halfWidth &&
                x <= item.position.x + halfWidth &&
                y >= item.position.y - halfDepth &&
                y <= item.position.y + halfDepth
            );
        }) || null;
    };

    /**
     * 가구 드롭 핸들러
     */
    const handleFurnitureDrop = (
        e: React.DragEvent<HTMLCanvasElement>,
        worldPosition: Point2D
    ): Furniture | null => {
        e.preventDefault();

        const furnitureId = e.dataTransfer.getData('furnitureId');
        const furnitureName = e.dataTransfer.getData('furnitureName');

        if (!furnitureId || !furnitureName) return null;

        // 기본 크기 설정 (cm)
        let width = 100;
        let depth = 60;
        let height = 80;

        // 타입별 기본 크기
        if (furnitureId === 'bed') { width = 160; depth = 200; height = 50; }
        if (furnitureId === 'sofa') { width = 200; depth = 90; height = 85; }
        if (furnitureId === 'wardrobe') { width = 120; depth = 60; height = 200; }
        if (furnitureId === 'desk') { width = 120; depth = 60; height = 75; }

        const newFurniture: Furniture = {
            id: `furniture-${Date.now()}`,
            type: furnitureId,
            name: furnitureName,
            position: worldPosition,
            rotation: 0,
            width,
            depth,
            height,
        };

        addFurniture(newFurniture);
        saveHistory();
        return newFurniture;
    };

    /**
     * 가구 회전
     */
    const rotateFurniture = (furnitureId: string): void => {
        const item = furniture.find(f => f.id === furnitureId);
        if (item) {
            updateFurniture(furnitureId, { rotation: (item.rotation + 90) % 360 });
            saveHistory();
        }
    };

    /**
     * 가구 이동 시작
     */
    const startDraggingFurniture = (furnitureId: string, clickPosition: Point2D): void => {
        const item = furniture.find(f => f.id === furnitureId);
        if (item) {
            setIsDraggingFurniture(true);
            setDragOffset({
                x: clickPosition.x - item.position.x,
                y: clickPosition.y - item.position.y,
            });
        }
    };

    /**
     * 가구 이동 중
     */
    const moveFurniture = (furnitureId: string, worldPosition: Point2D): void => {
        updateFurniture(furnitureId, {
            position: {
                x: worldPosition.x - dragOffset.x,
                y: worldPosition.y - dragOffset.y,
            },
        });
    };

    /**
     * 가구 이동 종료
     */
    const stopDraggingFurniture = (): void => {
        if (isDraggingFurniture) {
            setIsDraggingFurniture(false);
            saveHistory();
        }
    };

    return {
        // State
        isDraggingFurniture,
        setIsDraggingFurniture,
        dragOffset,
        setDragOffset,

        // Utilities
        findClickedFurniture,
        handleFurnitureDrop,
        rotateFurniture,
        startDraggingFurniture,
        moveFurniture,
        stopDraggingFurniture,
    };
};
