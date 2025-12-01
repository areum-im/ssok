'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useEditorStore, Point2D, Wall, Room } from '@/store/editorStore';
import { Minus, Square, MousePointer } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';

export default function Canvas2D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 벽 그리기용 임시 상태
  const [tempWallPoint, setTempWallPoint] = useState<Point2D | null>(null);

  // 방 그리기용 드래그 상태
  const [isDraggingRoom, setIsDraggingRoom] = useState(false);
  const [roomStartPoint, setRoomStartPoint] = useState<Point2D | null>(null);
  const [roomEndPoint, setRoomEndPoint] = useState<Point2D | null>(null);

  // Zustand 스토어에서 상태 가져오기
  const { walls, rooms, editMode, setEditMode, addWall, addRoom } = useEditorStore();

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

    // 그리드 그리기
    drawGrid(ctx, canvas.width, canvas.height);

    // 방 그리기 (벽 아래에)
    drawRooms(ctx, rooms);

    // 벽 그리기
    drawWalls(ctx, walls);

    // 임시 벽 점 그리기
    if (tempWallPoint && editMode === 'wall') {
      drawPoint(ctx, tempWallPoint, '#ef4444');
    }

    // 임시 방 그리기 (드래그 중)
    if (isDraggingRoom && roomStartPoint && roomEndPoint) {
      drawTempRectangle(ctx, roomStartPoint, roomEndPoint);
    }
  }, [walls, rooms, tempWallPoint, isDraggingRoom, roomStartPoint, roomEndPoint, editMode]);

  // 그리드 그리기
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 0.5;

    const gridSize = 20;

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

  // 방 그리기
  const drawRooms = (ctx: CanvasRenderingContext2D, rooms: Room[]) => {
    rooms.forEach((room) => {
      if (room.points.length < 3) return;

      // 다각형 채우기
      ctx.fillStyle = room.color || 'rgba(96, 165, 250, 0.2)';
      ctx.beginPath();
      ctx.moveTo(room.points[0].x, room.points[0].y);
      for (let i = 1; i < room.points.length; i++) {
        ctx.lineTo(room.points[i].x, room.points[i].y);
      }
      ctx.closePath();
      ctx.fill();

      // 다각형 테두리
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 꼭짓점 그리기
      room.points.forEach((point) => {
        drawPoint(ctx, point, '#3b82f6');
      });

      // 방 이름 표시 (중심점에)
      if (room.name) {
        const centerX = room.points.reduce((sum, p) => sum + p.x, 0) / room.points.length;
        const centerY = room.points.reduce((sum, p) => sum + p.y, 0) / room.points.length;

        ctx.fillStyle = '#1f2937';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(room.name, centerX, centerY);
      }
    });
  };

  // 임시 사각형 그리기 (드래그 중)
  const drawTempRectangle = (ctx: CanvasRenderingContext2D, start: Point2D, end: Point2D) => {
    const width = end.x - start.x;
    const height = end.y - start.y;

    // 사각형 채우기
    ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
    ctx.fillRect(start.x, start.y, width, height);

    // 사각형 테두리
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(start.x, start.y, width, height);
    ctx.setLineDash([]);

    // 네 꼭짓점 표시
    drawPoint(ctx, start, '#ef4444');
    drawPoint(ctx, { x: end.x, y: start.y }, '#ef4444');
    drawPoint(ctx, end, '#ef4444');
    drawPoint(ctx, { x: start.x, y: end.y }, '#ef4444');
  };

  // 벽 그리기
  const drawWalls = (ctx: CanvasRenderingContext2D, walls: Wall[]) => {
    walls.forEach((wall) => {
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(wall.start.x, wall.start.y);
      ctx.lineTo(wall.end.x, wall.end.y);
      ctx.stroke();

      drawPoint(ctx, wall.start, '#3b82f6');
      drawPoint(ctx, wall.end, '#3b82f6');
    });
  };

  // 점 그리기
  const drawPoint = (ctx: CanvasRenderingContext2D, point: Point2D, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fill();
  };

  // 마우스 다운 핸들러
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const point: Point2D = { x, y };

    // 벽 그리기 모드
    if (editMode === 'wall') {
      if (!tempWallPoint) {
        setTempWallPoint(point);
      } else {
        const newWall: Wall = {
          id: `wall-${Date.now()}`,
          start: tempWallPoint,
          end: point,
          thickness: 15,
        };
        addWall(newWall);
        setTempWallPoint(null);
      }
    }

    // 방 그리기 모드 - 드래그 시작
    if (editMode === 'room') {
      setIsDraggingRoom(true);
      setRoomStartPoint(point);
      setRoomEndPoint(point);
    }
  };

  // 마우스 이동 핸들러
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 벽 그리기 미리보기
    if (editMode === 'wall' && tempWallPoint) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid(ctx, canvas.width, canvas.height);
      drawRooms(ctx, rooms);
      drawWalls(ctx, walls);
      drawPoint(ctx, tempWallPoint, '#ef4444');

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 5]);

      ctx.beginPath();
      ctx.moveTo(tempWallPoint.x, tempWallPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.setLineDash([]);
    }

    // 방 그리기 - 드래그 중
    if (editMode === 'room' && isDraggingRoom && roomStartPoint) {
      setRoomEndPoint({ x, y });
    }
  };

  // 마우스 업 핸들러
  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (editMode === 'room' && isDraggingRoom && roomStartPoint && roomEndPoint) {
      // 최소 크기 체크 (너무 작은 사각형은 무시)
      const width = Math.abs(roomEndPoint.x - roomStartPoint.x);
      const height = Math.abs(roomEndPoint.y - roomStartPoint.y);

      if (width > 20 && height > 20) {
        // 사각형의 네 꼭짓점 계산
        const minX = Math.min(roomStartPoint.x, roomEndPoint.x);
        const maxX = Math.max(roomStartPoint.x, roomEndPoint.x);
        const minY = Math.min(roomStartPoint.y, roomEndPoint.y);
        const maxY = Math.max(roomStartPoint.y, roomEndPoint.y);

        const newRoom: Room = {
          id: `room-${Date.now()}`,
          name: `방 ${rooms.length + 1}`,
          points: [
            { x: minX, y: minY },      // 왼쪽 위
            { x: maxX, y: minY },      // 오른쪽 위
            { x: maxX, y: maxY },      // 오른쪽 아래
            { x: minX, y: maxY },      // 왼쪽 아래
          ],
          color: 'rgba(96, 165, 250, 0.2)',
        };

        addRoom(newRoom);
      }

      // 초기화
      setIsDraggingRoom(false);
      setRoomStartPoint(null);
      setRoomEndPoint(null);
    }
  };

  // ESC 키로 취소
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTempWallPoint(null);
        setIsDraggingRoom(false);
        setRoomStartPoint(null);
        setRoomEndPoint(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
          }}
          className="gap-2"
        >
          <Square className="w-4 h-4" />
          방 그리기
        </SSoKButton>

        <div className="ml-auto text-xs text-muted">
          {editMode === 'wall' && tempWallPoint && '두 번째 점을 클릭하세요 (ESC로 취소)'}
          {editMode === 'wall' && !tempWallPoint && '시작점을 클릭하세요'}
          {editMode === 'room' && !isDraggingRoom && '드래그하여 사각형 방을 그리세요'}
          {editMode === 'room' && isDraggingRoom && '마우스를 놓아 방을 완성하세요 (ESC로 취소)'}
          {editMode === 'select' && '객체를 선택하세요'}
        </div>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="flex-1 bg-white"
        style={{
          cursor: editMode === 'select' ? 'default' : 'crosshair',
        }}
      />

      {/* 하단 정보 */}
      <div className="h-10 bg-card border-t border-border flex items-center px-4 text-xs text-muted">
        벽: {walls.length}개 | 방: {rooms.length}개
        {tempWallPoint && ' | 벽 그리는 중...'}
        {isDraggingRoom && ' | 방 그리는 중...'}
      </div>
    </div>
  );
}
