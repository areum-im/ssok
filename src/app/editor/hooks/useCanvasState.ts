import { useState, useRef } from 'react';
import { Point2D } from '@/store/editorStore';

/**
 * 캔버스 상태 관리 훅
 * - 줌/팬 기능
 * - 뷰포트 변환
 */
export const useCanvasState = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // 줌/팬 상태
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState<Point2D>({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState<Point2D | null>(null);
    const [isSpacePressed, setIsSpacePressed] = useState(false);

    // 화면 중심 좌표 계산
    const getViewCenter = () => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const parent = canvas.parentElement;
        const width = parent ? parent.offsetWidth : canvas.width;
        const height = parent ? parent.offsetHeight : canvas.height;

        const screenX = width / 2;
        const screenY = height / 2;

        // 월드 좌표로 변환
        const worldX = (screenX - offset.x) / scale;
        const worldY = (screenY - offset.y) / scale;

        return { x: worldX, y: worldY };
    };

    return {
        canvasRef,
        scale,
        setScale,
        offset,
        setOffset,
        isPanning,
        setIsPanning,
        panStart,
        setPanStart,
        isSpacePressed,
        setIsSpacePressed,
        getViewCenter,
    };
};
