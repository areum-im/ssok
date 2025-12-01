'use client';

import React, { useEffect } from 'react';
import { Minus, Square, MousePointer, RotateCw } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { useCanvas2D } from '../hooks/useCanvas2D';
import {
  drawGrid, drawWalls, drawRooms, drawFurniture,
  drawTempRectangle, drawTempPolygon, drawPoint, drawLabel
} from '../utils/canvasDrawing';

export default function Canvas2D() {
  const {
    canvasRef,
    // State
    tempWallPoint, setTempWallPoint,
    isDraggingRoom, setIsDraggingRoom,
    roomStartPoint, setRoomStartPoint,
    roomEndPoint, setRoomEndPoint,
    isPolygonMode, setIsPolygonMode,
    polygonPoints, setPolygonPoints,
    isDraggingFurniture, setIsDraggingFurniture,
    scale,
    offset,
    isPanning,
    isSpacePressed,
    // Store
    walls, rooms, furniture,
    editMode, selectedId,
    setEditMode, setSelectedId,
    // Handlers
    handleDrop,
    handleDragOver,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleRotateFurniture
  } = useCanvas2D();

  // Canvas에 그리기
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas 크기 설정
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // 배경 클리어
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // 그리드 그리기 (화면 영역에 맞춰서)
    const startX = -offset.x / scale;
    const startY = -offset.y / scale;
    const endX = (canvas.width - offset.x) / scale;
    const endY = (canvas.height - offset.y) / scale;
    drawGrid(ctx, startX, startY, endX, endY, scale);

    // 방 그리기 (벽 아래에)
    drawRooms(ctx, rooms, scale);

    // 가구 그리기 (방 위에, 벽 아래에)
    drawFurniture(ctx, furniture, selectedId, scale);

    // 벽 그리기
    drawWalls(ctx, walls, selectedId, scale);

    // 임시 벽 점 그리기
    if (tempWallPoint && editMode === 'wall') {
      drawPoint(ctx, tempWallPoint, '#ef4444', scale);
    }

    // 임시 방 그리기 (드래그 중)
    if (isDraggingRoom && roomStartPoint && roomEndPoint) {
      drawTempRectangle(ctx, roomStartPoint, roomEndPoint, scale);
    }

    // 다각형 방 그리기 (진행 중)
    if (editMode === 'room' && isPolygonMode && polygonPoints.length > 0) {
      drawTempPolygon(ctx, polygonPoints, tempWallPoint, scale);
    }

    ctx.restore();
  }, [walls, rooms, furniture, tempWallPoint, isDraggingRoom, roomStartPoint, roomEndPoint, editMode, selectedId, isPolygonMode, polygonPoints, scale, offset, canvasRef]);

  return (
    <div className="w-full h-full flex flex-col">
      {/* 상단 툴바 */}
      <div className="h-14 bg-card border-b border-border flex items-center gap-2 px-4">
        <SSoKButton
          variant={editMode === 'select' ? 'primary' : 'ghost'}
          onClick={() => {
            setEditMode('select');
            setTempWallPoint(null);
            setIsDraggingRoom(false);
            setRoomStartPoint(null);
            setRoomEndPoint(null);
            setPolygonPoints([]);
          }}
          className="gap-2"
        >
          <MousePointer className="w-4 h-4" />
          선택
        </SSoKButton>
        <SSoKButton
          variant={editMode === 'wall' ? 'primary' : 'ghost'}
          onClick={() => {
            setEditMode('wall');
            setIsDraggingRoom(false);
            setRoomStartPoint(null);
            setRoomEndPoint(null);
            setPolygonPoints([]);
          }}
          className="gap-2"
        >
          <Minus className="w-4 h-4" />
          벽 그리기
        </SSoKButton>
        <SSoKButton
          variant={editMode === 'room' ? 'primary' : 'ghost'}
          onClick={() => {
            setEditMode('room');
            setTempWallPoint(null);
            // 모드 변경 시 초기화
            setIsDraggingRoom(false);
            setRoomStartPoint(null);
            setRoomEndPoint(null);
            setPolygonPoints([]);
          }}
          className="gap-2"
        >
          <Square className="w-4 h-4" />
          방 그리기
        </SSoKButton>

        {/* 다각형 모드 토글 (방 그리기 모드일 때만 표시) */}
        {editMode === 'room' && (
          <div className="flex items-center gap-2 ml-2 bg-secondary/20 p-1 rounded-lg">
            <button
              onClick={() => {
                setIsPolygonMode(false);
                setPolygonPoints([]);
              }}
              className={`px-2 py-1 text-xs rounded ${!isPolygonMode ? 'bg-white shadow text-primary font-medium' : 'text-muted-foreground hover:bg-white/50'}`}
            >
              사각형
            </button>
            <button
              onClick={() => {
                setIsPolygonMode(true);
                setPolygonPoints([]);
              }}
              className={`px-2 py-1 text-xs rounded ${isPolygonMode ? 'bg-white shadow text-primary font-medium' : 'text-muted-foreground hover:bg-white/50'}`}
            >
              다각형
            </button>
          </div>
        )}


        {/* 선택된 가구 회전 버튼 */}
        {editMode === 'select' && selectedId && (
          <SSoKButton
            variant="ghost"
            onClick={handleRotateFurniture}
            className="gap-2 ml-2"
            title="회전 (R)"
          >
            <RotateCw className="w-4 h-4" />
            회전
          </SSoKButton>
        )}

        <div className="ml-auto text-xs text-muted">
          {editMode === 'wall' && tempWallPoint && '두 번째 점을 클릭하세요 (ESC로 취소)'}
          {editMode === 'wall' && !tempWallPoint && '시작점을 클릭하세요'}
          {editMode === 'room' && !isPolygonMode && !isDraggingRoom && '드래그하여 사각형 방을 그리세요'}
          {editMode === 'room' && !isPolygonMode && isDraggingRoom && '마우스를 놓아 방을 완성하세요 (ESC로 취소)'}
          {editMode === 'room' && isPolygonMode && polygonPoints.length === 0 && '시작점을 클릭하세요'}
          {editMode === 'room' && isPolygonMode && polygonPoints.length > 0 && '다음 점을 클릭하세요 (시작점 클릭하여 완료)'}
          {editMode === 'select' && !selectedId && '객체를 선택하거나 가구를 드래그하여 배치하세요 (Space+드래그로 화면이동)'}
          {editMode === 'select' && selectedId && '드래그하여 이동, R키로 회전'}
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="flex-1 bg-white"
        style={{
          cursor: isPanning || isSpacePressed ? 'grab' : editMode === 'select' ? (isDraggingFurniture ? 'grabbing' : 'grab') : 'crosshair',
        }}
      />

      {/* 하단 정보 */}
      <div className="h-10 bg-card border-t border-border flex items-center px-4 text-xs text-muted">
        벽: {walls.length}개 | 방: {rooms.length}개 | 가구: {furniture.length}개
        {tempWallPoint && ' | 벽 그리는 중...'}
        {isDraggingRoom && ' | 방 그리는 중...'}
        {selectedId && ' | 가구 선택됨'}
        <span className="ml-auto">
          {Math.round(scale * 100)}%
        </span>
      </div>
    </div>
  );
}
