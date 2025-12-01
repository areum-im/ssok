'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useEditorStore, Point2D, Wall, Room, Furniture } from '@/store/editorStore';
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

  // 가구 이동용 상태
  const [isDraggingFurniture, setIsDraggingFurniture] = useState(false);
  const [dragOffset, setDragOffset] = useState<Point2D>({ x: 0, y: 0 });

  // Zustand 스토어에서 상태 가져오기
  const {
    walls, rooms, furniture,
    editMode, selectedId,
    setEditMode, setSelectedId,
    addWall, addRoom, addFurniture, updateFurniture,
    deleteWall, deleteFurniture
  } = useEditorStore();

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

    // 가구 그리기 (방 위에, 벽 아래에)
    drawFurniture(ctx, furniture);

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
  }, [walls, rooms, furniture, tempWallPoint, isDraggingRoom, roomStartPoint, roomEndPoint, editMode, selectedId]);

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

  // 가구 그리기
  const drawFurniture = (ctx: CanvasRenderingContext2D, furnitureList: Furniture[]) => {
    furnitureList.forEach((item) => {
      ctx.save();

      // 위치 이동 및 회전
      ctx.translate(item.position.x, item.position.y);
      ctx.rotate((item.rotation * Math.PI) / 180);

      // 픽셀 단위 크기 (cm -> px, 1m = 20px 이므로 100cm = 20px => 1cm = 0.2px)
      const widthPx = item.width * 0.2;
      const depthPx = item.depth * 0.2;

      // 선택된 가구 강조
      const isSelected = item.id === selectedId;

      // 가구 사각형 그리기
      ctx.fillStyle = isSelected ? 'rgba(249, 115, 22, 0.3)' : 'rgba(251, 146, 60, 0.2)';
      ctx.strokeStyle = isSelected ? '#f97316' : '#fb923c';
      ctx.lineWidth = isSelected ? 2 : 1;

      // 중심점이 (0,0)이 되도록 그리기
      ctx.fillRect(-widthPx / 2, -depthPx / 2, widthPx, depthPx);
      ctx.strokeRect(-widthPx / 2, -depthPx / 2, widthPx, depthPx);

      // 가구 이름 표시
      ctx.fillStyle = '#c2410c';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, 0, 0);

      // 앞쪽 표시 (화살표 등)
      ctx.beginPath();
      ctx.moveTo(0, -depthPx / 2);
      ctx.lineTo(-3, -depthPx / 2 + 5);
      ctx.lineTo(3, -depthPx / 2 + 5);
      ctx.closePath();
      ctx.fillStyle = '#f97316';
      ctx.fill();

      ctx.restore();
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
      const isSelected = wall.id === selectedId;

      ctx.strokeStyle = isSelected ? '#f97316' : '#1f2937'; // 선택 시 주황색
      ctx.lineWidth = isSelected ? 6 : 4; // 선택 시 두껍게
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

  // 드롭 핸들러 (가구 배치)
  const handleDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const furnitureId = e.dataTransfer.getData('furnitureId');
    const furnitureName = e.dataTransfer.getData('furnitureName');

    if (furnitureId && furnitureName) {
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
        position: { x, y },
        rotation: 0,
        width,
        depth,
        height,
      };

      addFurniture(newFurniture);
      setEditMode('select');
      setSelectedId(newFurniture.id);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  };

  // 마우스 다운 핸들러
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    // 벽 그리기 모드일 때 스냅 적용
    if (editMode === 'wall') {
      const SNAP_THRESHOLD = 15;
      let snapped = false;

      // 1. 꼭짓점 스냅 (우선순위 높음)
      for (const wall of walls) {
        if (Math.abs(x - wall.start.x) < SNAP_THRESHOLD && Math.abs(y - wall.start.y) < SNAP_THRESHOLD) {
          x = wall.start.x;
          y = wall.start.y;
          snapped = true;
          break;
        }
        if (Math.abs(x - wall.end.x) < SNAP_THRESHOLD && Math.abs(y - wall.end.y) < SNAP_THRESHOLD) {
          x = wall.end.x;
          y = wall.end.y;
          snapped = true;
          break;
        }
      }

      // 2. 직선 보정 (자석 효과) - 꼭짓점 스냅이 안 되었을 때만
      if (!snapped && tempWallPoint) {
        if (Math.abs(x - tempWallPoint.x) < SNAP_THRESHOLD) x = tempWallPoint.x;
        if (Math.abs(y - tempWallPoint.y) < SNAP_THRESHOLD) y = tempWallPoint.y;
      }
    }

    const point: Point2D = { x, y };

    // 선택 모드일 때 가구 선택 체크
    if (editMode === 'select') {
      // 1. 가구 선택 (우선순위)
      const clickedFurniture = [...furniture].reverse().find(item => {
        const widthPx = item.width * 0.2;
        const depthPx = item.depth * 0.2;
        const halfW = widthPx / 2;
        const halfD = depthPx / 2;

        return (
          x >= item.position.x - halfW &&
          x <= item.position.x + halfW &&
          y >= item.position.y - halfD &&
          y <= item.position.y + halfD
        );
      });

      if (clickedFurniture) {
        setSelectedId(clickedFurniture.id);
        setIsDraggingFurniture(true);
        setDragOffset({
          x: x - clickedFurniture.position.x,
          y: y - clickedFurniture.position.y
        });
        return;
      }

      // 2. 벽 선택 (가구가 선택되지 않았을 때)
      const clickedWall = walls.find(wall => {
        // 점과 선분 사이의 거리 계산 (Point to Line Segment Distance)
        const A = x - wall.start.x;
        const B = y - wall.start.y;
        const C = wall.end.x - wall.start.x;
        const D = wall.end.y - wall.start.y;

        const dot = A * C + B * D;
        const len_sq = C * C + D * D;
        let param = -1;
        if (len_sq !== 0) // in case of 0 length line
          param = dot / len_sq;

        let xx, yy;

        if (param < 0) {
          xx = wall.start.x;
          yy = wall.start.y;
        }
        else if (param > 1) {
          xx = wall.end.x;
          yy = wall.end.y;
        }
        else {
          xx = wall.start.x + param * C;
          yy = wall.start.y + param * D;
        }

        const dx = x - xx;
        const dy = y - yy;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < 10; // 10px 이내 클릭 시 선택
      });

      if (clickedWall) {
        setSelectedId(clickedWall.id);
      } else {
        setSelectedId(null);
      }
    }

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
    let x = e.clientX - rect.left;
    let y = e.clientY - rect.top;

    let isSnappedToVertex = false;

    // 벽 그리기 모드일 때 스냅 적용 (미리보기)
    if (editMode === 'wall') {
      const SNAP_THRESHOLD = 15;

      // 1. 꼭짓점 스냅 (우선순위 높음)
      for (const wall of walls) {
        if (Math.abs(x - wall.start.x) < SNAP_THRESHOLD && Math.abs(y - wall.start.y) < SNAP_THRESHOLD) {
          x = wall.start.x;
          y = wall.start.y;
          isSnappedToVertex = true;
          break;
        }
        if (Math.abs(x - wall.end.x) < SNAP_THRESHOLD && Math.abs(y - wall.end.y) < SNAP_THRESHOLD) {
          x = wall.end.x;
          y = wall.end.y;
          isSnappedToVertex = true;
          break;
        }
      }

      // 2. 직선 보정 (자석 효과) - 꼭짓점 스냅이 안 되었을 때만
      if (!isSnappedToVertex && tempWallPoint) {
        if (Math.abs(x - tempWallPoint.x) < SNAP_THRESHOLD) x = tempWallPoint.x;
        if (Math.abs(y - tempWallPoint.y) < SNAP_THRESHOLD) y = tempWallPoint.y;
      }
    }

    // 가구 이동
    if (isDraggingFurniture && selectedId) {
      updateFurniture(selectedId, {
        position: {
          x: x - dragOffset.x,
          y: y - dragOffset.y
        }
      });
      return;
    }

    // 벽 그리기 미리보기
    if (editMode === 'wall' && tempWallPoint) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid(ctx, canvas.width, canvas.height);
      drawRooms(ctx, rooms);
      drawFurniture(ctx, furniture); // 가구도 다시 그림
      drawWalls(ctx, walls);
      drawPoint(ctx, tempWallPoint, '#ef4444');

      // 미리보기 선
      ctx.strokeStyle = isSnappedToVertex ? '#22c55e' : '#ef4444'; // 스냅되면 초록색, 아니면 빨간색
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.setLineDash([5, 5]);

      ctx.beginPath();
      ctx.moveTo(tempWallPoint.x, tempWallPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.setLineDash([]);

      // 끝점 표시 (스냅 여부에 따라 색상 변경)
      drawPoint(ctx, { x, y }, isSnappedToVertex ? '#22c55e' : '#ef4444');
    }

    // 방 그리기 - 드래그 중
    if (editMode === 'room' && isDraggingRoom && roomStartPoint) {
      setRoomEndPoint({ x, y });
    }
  };

  // 마우스 업 핸들러
  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // 가구 드래그 종료
    if (isDraggingFurniture) {
      setIsDraggingFurniture(false);
    }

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

  // 키보드 이벤트 (회전, 삭제)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTempWallPoint(null);
        setIsDraggingRoom(false);
        setRoomStartPoint(null);
        setRoomEndPoint(null);
        setIsDraggingFurniture(false);
        setSelectedId(null);
      }

      // 가구 회전 (R 키)
      if ((e.key === 'r' || e.key === 'R') && selectedId) {
        const item = furniture.find(f => f.id === selectedId);
        if (item) {
          updateFurniture(selectedId, { rotation: (item.rotation + 90) % 360 });
        }
      }

      // 삭제 (Delete/Backspace)
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        // 가구 삭제
        const furnitureItem = furniture.find(f => f.id === selectedId);
        if (furnitureItem) {
          deleteFurniture(selectedId);
          setSelectedId(null);
          return;
        }

        // 벽 삭제
        const wallItem = walls.find(w => w.id === selectedId);
        if (wallItem) {
          deleteWall(selectedId);
          setSelectedId(null);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, furniture, walls, updateFurniture, deleteFurniture, deleteWall]);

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
          {editMode === 'select' && !selectedId && '객체를 선택하거나 가구를 드래그하여 배치하세요'}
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
          cursor: editMode === 'select' ? (isDraggingFurniture ? 'grabbing' : 'grab') : 'crosshair',
        }}
      />

      {/* 하단 정보 */}
      <div className="h-10 bg-card border-t border-border flex items-center px-4 text-xs text-muted">
        벽: {walls.length}개 | 방: {rooms.length}개 | 가구: {furniture.length}개
        {tempWallPoint && ' | 벽 그리는 중...'}
        {isDraggingRoom && ' | 방 그리는 중...'}
        {selectedId && ' | 가구 선택됨'}
      </div>
    </div>
  );
}
