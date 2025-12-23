import { useState } from 'react';
import { Point2D, Wall, Opening, useEditorStore } from '@/store/editorStore';
import { isSameWall } from '../utils/wallDeduplication';

/**
 * 문/창문 관리 훅
 * - 문/창문 배치
 * - 문/창문 미리보기
 * - 문/창문 삭제
 */
export const useOpeningManagement = () => {
    const {
        walls,
        updateWall,
        saveHistory,
    } = useEditorStore();

    // 문/창문 미리보기 상태
    const [tempOpening, setTempOpening] = useState<{
        wallId: string;
        type: 'door' | 'window';
        position: number;
        width: number;
        point: Point2D;
    } | null>(null);

    /**
     * 가장 가까운 벽 찾기 및 투영점 계산
     */
    const findNearestWall = (
        x: number,
        y: number,
        threshold: number = 20
    ): {
        wall: Wall;
        projectionPoint: Point2D;
        projectionRatio: number;
    } | null => {
        let nearestWall: Wall | null = null;
        let minDistance = Infinity;
        let projectionPoint: Point2D | null = null;
        let projectionRatio = 0;

        walls.forEach(wall => {
            const A = x - wall.start.x;
            const B = y - wall.start.y;
            const C = wall.end.x - wall.start.x;
            const D = wall.end.y - wall.start.y;

            const dot = A * C + B * D;
            const len_sq = C * C + D * D;
            let param = -1;
            if (len_sq !== 0) param = dot / len_sq;

            let xx, yy;

            if (param < 0) {
                xx = wall.start.x;
                yy = wall.start.y;
                param = 0;
            } else if (param > 1) {
                xx = wall.end.x;
                yy = wall.end.y;
                param = 1;
            } else {
                xx = wall.start.x + param * C;
                yy = wall.start.y + param * D;
            }

            const dx = x - xx;
            const dy = y - yy;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < threshold && distance < minDistance) {
                minDistance = distance;
                nearestWall = wall;
                projectionPoint = { x: xx, y: yy };
                projectionRatio = param;
            }
        });

        if (nearestWall && projectionPoint) {
            return {
                wall: nearestWall,
                projectionPoint,
                projectionRatio,
            };
        }

        return null;
    };

    /**
     * 문/창문 미리보기 업데이트
     */
    const updateOpeningPreview = (
        x: number,
        y: number,
        type: 'door' | 'window'
    ): void => {
        const result = findNearestWall(x, y);

        if (result) {
            setTempOpening({
                wallId: result.wall.id,
                type,
                position: result.projectionRatio,
                width: type === 'door' ? 90 : 120,
                point: result.projectionPoint,
            });
        } else {
            setTempOpening(null);
        }
    };

    /**
     * 문/창문 배치
     */
    const placeOpening = (): boolean => {
        if (!tempOpening) return false;

        const targetWall = walls.find(w => w.id === tempOpening.wallId);
        if (!targetWall) return false;

        const newOpening: Opening = {
            id: `opening-${Date.now()}`,
            type: tempOpening.type,
            position: tempOpening.position,
            width: tempOpening.width,
        };

        const updatedOpenings = targetWall.openings
            ? [...targetWall.openings, newOpening]
            : [newOpening];
        updateWall(targetWall.id, { openings: updatedOpenings });

        // 같은 위치에 있는 다른 벽들에도 오프닝 추가 (겹친 벽 처리)
        const overlappingWalls = walls.filter(w =>
            w.id !== targetWall.id && isSameWall(w, targetWall)
        );

        overlappingWalls.forEach(wall => {
            const duplicateOpening: Opening = {
                id: `opening-${Date.now()}-${wall.id}`,
                type: tempOpening.type,
                position: tempOpening.position,
                width: tempOpening.width,
            };
            const wallOpenings = wall.openings
                ? [...wall.openings, duplicateOpening]
                : [duplicateOpening];
            updateWall(wall.id, { openings: wallOpenings });
        });

        saveHistory();
        setTempOpening(null);
        return true;
    };

    /**
     * 문/창문 클릭 감지
     */
    const findClickedOpening = (x: number, y: number, threshold: number = 25): string | null => {
        for (const wall of walls) {
            if (!wall.openings) continue;

            for (const opening of wall.openings) {
                const dx = wall.end.x - wall.start.x;
                const dy = wall.end.y - wall.start.y;
                const openingX = wall.start.x + dx * opening.position;
                const openingY = wall.start.y + dy * opening.position;

                const dist = Math.sqrt(Math.pow(x - openingX, 2) + Math.pow(y - openingY, 2));

                if (dist < threshold) {
                    return opening.id;
                }
            }
        }
        return null;
    };

    /**
     * 문/창문 삭제
     */
    const deleteOpening = (openingId: string): boolean => {
        let deleted = false;

        walls.forEach(wall => {
            if (wall.openings && wall.openings.some(o => o.id === openingId)) {
                const newOpenings = wall.openings.filter(o => o.id !== openingId);
                updateWall(wall.id, { openings: newOpenings });
                deleted = true;
            }
        });

        if (deleted) {
            saveHistory();
        }

        return deleted;
    };

    return {
        // State
        tempOpening,
        setTempOpening,

        // Utilities
        findNearestWall,
        updateOpeningPreview,
        placeOpening,
        findClickedOpening,
        deleteOpening,
    };
};
