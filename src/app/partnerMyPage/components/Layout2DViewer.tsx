'use client';

import React, { useRef, useEffect, useState } from 'react';
import type { Layout2DData, Item } from '../../../types/partner.types';

interface Layout2DViewerProps {
  layout: Layout2DData;
  items: Item[];
}

export default function Layout2DViewer({ layout, items }: Layout2DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;
  const PIXELS_PER_METER = 50;

  const drawGrid = (
    ctx: CanvasRenderingContext2D, 
    width: number, 
    height: number, 
    currentScale: number
  ): void => {
    const gridSize = PIXELS_PER_METER * currentScale;
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  };

  const drawWalls = (
    ctx: CanvasRenderingContext2D,
    layoutData: Layout2DData,
    pixelsPerMeter: number
  ): void => {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#F8FAFC';

    const roomWidthPx = layoutData.roomWidth * pixelsPerMeter;
    const roomHeightPx = layoutData.roomHeight * pixelsPerMeter;

    ctx.fillRect(0, 0, roomWidthPx, roomHeightPx);

    if (layoutData.walls && layoutData.walls.length > 0) {
      ctx.beginPath();
      layoutData.walls.forEach((wall, index) => {
        const x1 = wall.x1 * pixelsPerMeter;
        const y1 = wall.y1 * pixelsPerMeter;
        const x2 = wall.x2 * pixelsPerMeter;
        const y2 = wall.y2 * pixelsPerMeter;

        if (index === 0) {
          ctx.moveTo(x1, y1);
        }
        ctx.lineTo(x2, y2);
      });
      ctx.stroke();
    } else {
      ctx.strokeRect(0, 0, roomWidthPx, roomHeightPx);
    }
  };

  const drawDoors = (
    ctx: CanvasRenderingContext2D,
    layoutData: Layout2DData,
    pixelsPerMeter: number
  ): void => {
    if (!layoutData.doors || layoutData.doors.length === 0) return;

    ctx.strokeStyle = '#6366F1';
    ctx.fillStyle = '#6366F1';
    ctx.lineWidth = 2;

    layoutData.doors.forEach(door => {
      const x = door.x * pixelsPerMeter;
      const y = door.y * pixelsPerMeter;
      const width = door.width * pixelsPerMeter;

      ctx.beginPath();
      ctx.arc(x + width / 2, y, width / 2, 0, Math.PI, true);
      ctx.stroke();
      ctx.fillRect(x, y - 2, width, 4);
    });
  };

  const drawItems = (
    ctx: CanvasRenderingContext2D,
    layoutData: Layout2DData,
    itemsList: Item[],
    pixelsPerMeter: number
  ): void => {
    if (layoutData.items.length === 0) return;

    layoutData.items.forEach(layoutItem => {
      const item = itemsList.find(i => i.id === layoutItem.itemId);
      if (!item) return;

      const x = layoutItem.x * pixelsPerMeter;
      const y = layoutItem.y * pixelsPerMeter;
      const width = layoutItem.width * pixelsPerMeter;
      const height = layoutItem.height * pixelsPerMeter;

      ctx.save();

      if (layoutItem.rotation) {
        ctx.translate(x + width / 2, y + height / 2);
        ctx.rotate((layoutItem.rotation * Math.PI) / 180);
        ctx.translate(-(x + width / 2), -(y + height / 2));
      }

      ctx.fillStyle = '#6366F1';
      ctx.globalAlpha = 0.3;
      ctx.fillRect(x, y, width, height);

      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#6366F1';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = '#1E293B';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, x + width / 2, y + height / 2);

      ctx.restore();
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();

    const centerX = CANVAS_WIDTH / 2;
    const centerY = CANVAS_HEIGHT / 2;
    const roomWidthPx = layout.roomWidth * PIXELS_PER_METER * scale;
    const roomHeightPx = layout.roomHeight * PIXELS_PER_METER * scale;

    ctx.translate(centerX + offset.x, centerY + offset.y);
    ctx.translate(-roomWidthPx / 2, -roomHeightPx / 2);

    drawGrid(ctx, roomWidthPx, roomHeightPx, scale);
    drawWalls(ctx, layout, PIXELS_PER_METER * scale);
    drawDoors(ctx, layout, PIXELS_PER_METER * scale);
    drawItems(ctx, layout, items, PIXELS_PER_METER * scale);

    ctx.restore();
  }, [layout, items, scale, offset]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = (): void => {
    setIsDragging(false);
  };

  const handleMouseLeave = (): void => {
    setIsDragging(false);
  };

  const handleZoomIn = (): void => {
    setScale(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = (): void => {
    setScale(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleResetView = (): void => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="border border-[#A3B3C1]/30 rounded-xl bg-white cursor-move"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      />

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="w-10 h-10 rounded-lg bg-white border border-[#A3B3C1]/30 hover:bg-[#F8FAFC] transition-colors flex items-center justify-center shadow-sm"
          title="확대"
          type="button"
        >
          <svg className="w-5 h-5 text-[#1E293B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
        <button
          onClick={handleZoomOut}
          className="w-10 h-10 rounded-lg bg-white border border-[#A3B3C1]/30 hover:bg-[#F8FAFC] transition-colors flex items-center justify-center shadow-sm"
          title="축소"
          type="button"
        >
          <svg className="w-5 h-5 text-[#1E293B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </button>
        <button
          onClick={handleResetView}
          className="w-10 h-10 rounded-lg bg-white border border-[#A3B3C1]/30 hover:bg-[#F8FAFC] transition-colors flex items-center justify-center shadow-sm"
          title="초기화"
          type="button"
        >
          <svg className="w-5 h-5 text-[#1E293B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-[#64748B]">
        <div>
          <span className="font-medium text-[#1E293B]">{layout.roomType}</span>
          {' · '}
          <span>{layout.roomWidth}m × {layout.roomHeight}m</span>
        </div>
        <div>
          배치된 물품: <span className="font-medium text-[#1E293B]">{layout.items.length}개</span>
        </div>
      </div>

      <div className="mt-2 text-xs text-[#64748B]">
        💡 마우스 드래그로 이동, 버튼으로 확대/축소
      </div>
    </div>
  );
}