import { useState, useEffect, useRef } from 'react';
import { useEditorStore, Point2D, Wall, Room, Furniture } from '@/store/editorStore';
import { toWorld } from '../utils/geometry';

export const useCanvas2D = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 벽 그리기용 임시 상태
  const [tempWallPoint, setTempWallPoint] = useState<Point2D | null>(null);

  // 방 그리기용 드래그 상태
  const [isDraggingRoom, setIsDraggingRoom] = useState(false);
  const [roomStartPoint, setRoomStartPoint] = useState<Point2D | null>(null);
  const [roomEndPoint, setRoomEndPoint] = useState<Point2D | null>(null);

  // 다각형 방 그리기 상태
  const [isPolygonMode, setIsPolygonMode] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState<Point2D[]>([]);

  // 가구 이동용 상태
  const [isDraggingFurniture, setIsDraggingFurniture] = useState(false);
  const [dragOffset, setDragOffset] = useState<Point2D>({ x: 0, y: 0 });

  // 줌/팬 상태
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<Point2D>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<Point2D | null>(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Zustand 스토어에서 상태 가져오기
  const {
    walls, rooms, furniture,
    editMode, selectedId,
    setEditMode, setSelectedId,
    addWall, addRoom, addFurniture, updateFurniture,
    deleteWall, deleteFurniture
  } = useEditorStore();

  // 드롭 핸들러 (가구 배치)
  const handleDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    const { x, y } = toWorld(screenX, screenY, scale, offset);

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
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    // 팬 기능 (Space 키 또는 휠 클릭)
    if (isSpacePressed || e.button === 1) {
      setIsPanning(true);
      setPanStart({ x: screenX, y: screenY });
      return;
    }

    let { x, y } = toWorld(screenX, screenY, scale, offset);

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
        const widthPx = item.width * 0.5;
        const depthPx = item.depth * 0.5;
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

    // 방 그리기 모드
    if (editMode === 'room') {
      if (isPolygonMode) {
        // 다각형 모드: 클릭 시에도 스냅 적용
        const SNAP_THRESHOLD = 15;
        let snappedX = x;
        let snappedY = y;
        let isSnapped = false;

        // 1. 시작점 스냅 (닫기 위해)
        if (polygonPoints.length > 2) {
          const startPoint = polygonPoints[0];
          if (Math.abs(x - startPoint.x) < SNAP_THRESHOLD && Math.abs(y - startPoint.y) < SNAP_THRESHOLD) {
            snappedX = startPoint.x;
            snappedY = startPoint.y;
            isSnapped = true;
          }
        }

        // 2. 축 스냅 (직선 그리기) - 시작점 스냅이 안 되었을 때만
        if (!isSnapped && polygonPoints.length > 0) {
          const lastPoint = polygonPoints[polygonPoints.length - 1];
          // X축 정렬 (수직선)
          if (Math.abs(x - lastPoint.x) < SNAP_THRESHOLD) {
            snappedX = lastPoint.x;
          }
          // Y축 정렬 (수평선)
          if (Math.abs(y - lastPoint.y) < SNAP_THRESHOLD) {
            snappedY = lastPoint.y;
          }
        }

        const snappedPoint = { x: snappedX, y: snappedY };

        // 다각형 모드
        if (polygonPoints.length === 0) {
          setPolygonPoints([snappedPoint]);
        } else {
          // 시작점 근처 클릭 시 닫기 (완료)
          const startPoint = polygonPoints[0];
          const dist = Math.sqrt(Math.pow(snappedPoint.x - startPoint.x, 2) + Math.pow(snappedPoint.y - startPoint.y, 2));

          if (dist < 5 && polygonPoints.length >= 3) { // 거리 체크를 더 엄격하게 (이미 스냅되었으므로)
            // 방 생성
            const newRoom: Room = {
              id: `room-${Date.now()}`,
              name: `방 ${rooms.length + 1}`,
              points: polygonPoints,
              color: 'rgba(96, 165, 250, 0.2)',
            };
            addRoom(newRoom);
            setPolygonPoints([]);
          } else {
            // 점 추가
            setPolygonPoints([...polygonPoints, snappedPoint]);
          }
        }
      } else {
        // 사각형 드래그 모드
        setIsDraggingRoom(true);
        setRoomStartPoint(point);
        setRoomEndPoint(point);
      }
    }
  };

  // 마우스 이동 핸들러
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    // 팬 이동
    if (isPanning && panStart) {
      const dx = screenX - panStart.x;
      const dy = screenY - panStart.y;
      setOffset({
        x: offset.x + dx,
        y: offset.y + dy,
      });
      setPanStart({ x: screenX, y: screenY });
      return;
    }

    let { x, y } = toWorld(screenX, screenY, scale, offset);

    // 벽 그리기 모드일 때 스냅 적용 (미리보기)
    if (editMode === 'wall') {
      const SNAP_THRESHOLD = 15;

      // 1. 꼭짓점 스냅 (우선순위 높음)
      for (const wall of walls) {
        if (Math.abs(x - wall.start.x) < SNAP_THRESHOLD && Math.abs(y - wall.start.y) < SNAP_THRESHOLD) {
          x = wall.start.x;
          y = wall.start.y;
          break;
        }
        if (Math.abs(x - wall.end.x) < SNAP_THRESHOLD && Math.abs(y - wall.end.y) < SNAP_THRESHOLD) {
          x = wall.end.x;
          y = wall.end.y;
          break;
        }
      }

      // 2. 직선 보정 (자석 효과) - 꼭짓점 스냅이 안 되었을 때만
      // 여기서는 미리보기만 하므로 실제 좌표를 바꾸진 않지만, 시각적 피드백을 위해 필요할 수 있음.
      // 하지만 Canvas2D의 draw 로직에서 처리하는게 나을 수도 있음.
      // 일단 여기서는 좌표만 계산.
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

    // 방 그리기 - 드래그 중
    if (editMode === 'room') {
      if (isPolygonMode) {
        // 다각형 모드: 스냅 적용
        const SNAP_THRESHOLD = 15;
        let snappedX = x;
        let snappedY = y;
        let isSnapped = false;

        // 1. 시작점 스냅 (닫기 위해)
        if (polygonPoints.length > 2) {
          const startPoint = polygonPoints[0];
          if (Math.abs(x - startPoint.x) < SNAP_THRESHOLD && Math.abs(y - startPoint.y) < SNAP_THRESHOLD) {
            snappedX = startPoint.x;
            snappedY = startPoint.y;
            isSnapped = true;
          }
        }

        // 2. 축 스냅 (직선 그리기) - 시작점 스냅이 안 되었을 때만
        if (!isSnapped && polygonPoints.length > 0) {
          const lastPoint = polygonPoints[polygonPoints.length - 1];
          // X축 정렬 (수직선)
          if (Math.abs(x - lastPoint.x) < SNAP_THRESHOLD) {
            snappedX = lastPoint.x;
          }
          // Y축 정렬 (수평선)
          if (Math.abs(y - lastPoint.y) < SNAP_THRESHOLD) {
            snappedY = lastPoint.y;
          }
        }

        setTempWallPoint({ x: snappedX, y: snappedY }); // 다각형 모드에서는 tempWallPoint를 미리보기 점으로 사용
      } else if (isDraggingRoom && roomStartPoint) {
        setRoomEndPoint({ x, y });
      }
    }
  };

  // 마우스 업 핸들러
  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsPanning(false);
    setPanStart(null);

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
        setPolygonPoints([]);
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

  // 가구 회전 핸들러 (외부 노출용)
  const handleRotateFurniture = () => {
    if (selectedId) {
      const item = furniture.find(f => f.id === selectedId);
      if (item) {
        updateFurniture(selectedId, { rotation: (item.rotation + 90) % 360 });
      }
    }
  };

  // Space 키 이벤트 리스너
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // 휠 줌 핸들러 (Native Event Listener for non-passive)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      const newScale = Math.min(Math.max(0.1, scale + delta), 5); // 0.1x ~ 5x

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // 현재 마우스 위치의 월드 좌표
      const worldX = (mouseX - offset.x) / scale;
      const worldY = (mouseY - offset.y) / scale;

      // 새로운 오프셋 계산 (마우스 위치가 유지되도록)
      const newOffset = {
        x: mouseX - worldX * newScale,
        y: mouseY - worldY * newScale,
      };

      setScale(newScale);
      setOffset(newOffset);
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [scale, offset]);

  return {
    canvasRef,
    // State
    tempWallPoint, setTempWallPoint,
    isDraggingRoom, setIsDraggingRoom,
    roomStartPoint, setRoomStartPoint,
    roomEndPoint, setRoomEndPoint,
    isPolygonMode, setIsPolygonMode,
    polygonPoints, setPolygonPoints,
    isDraggingFurniture, setIsDraggingFurniture,
    scale, setScale,
    offset, setOffset,
    isPanning, setIsPanning,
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
    handleRotateFurniture,
    // Store Actions
    addWall, addRoom, addFurniture,
    updateFurniture, deleteFurniture, deleteWall,
    // handleWheel removed (handled internally)
  };
};
