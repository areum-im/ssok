import { useState, useEffect, useRef } from 'react';
import { useEditorStore, Point2D, Wall, Room, Furniture, Opening } from '@/store/editorStore';
import { toWorld, isPointInPolygon } from '../utils/geometry';
import { mergeWalls, isSameWall } from '../utils/wallDeduplication';

export const useCanvas2D = (onDelete?: (id: string) => void) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onDeleteRef = useRef(onDelete);
  useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);

  // 벽 그리기용 임시 상태
  const [tempWallPoint, setTempWallPoint] = useState<Point2D | null>(null);
  const [tempWallEnd, setTempWallEnd] = useState<Point2D | null>(null);

  // 방 그리기용 드래그 상태
  const [isDraggingRoom, setIsDraggingRoom] = useState(false);
  const [roomStartPoint, setRoomStartPoint] = useState<Point2D | null>(null);
  const [roomEndPoint, setRoomEndPoint] = useState<Point2D | null>(null);

  // 다각형 방 그리기 상태
  const [isPolygonMode, setIsPolygonMode] = useState(false);
  const [polygonPoints, setPolygonPoints] = useState<Point2D[]>([]);

  // 문/창문 미리보기 상태
  const [tempOpening, setTempOpening] = useState<{
    wallId: string;
    type: 'door' | 'window';
    position: number;
    width: number;
    point: Point2D; // 화면 표시용 절대 좌표
  } | null>(null);

  // 가구 이동용 상태
  const [isDraggingFurniture, setIsDraggingFurniture] = useState(false);
  const [dragOffset, setDragOffset] = useState<Point2D>({ x: 0, y: 0 });

  // 방 크기 조절용 상태
  const [isResizingRoom, setIsResizingRoom] = useState(false);
  const [resizingRoomId, setResizingRoomId] = useState<string | null>(null);
  const [resizingPointIndex, setResizingPointIndex] = useState<number | null>(null);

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

    // 캔버스 크기 가져오기 (부모 요소 기준)
    const parent = canvas.parentElement;
    const width = parent ? parent.offsetWidth : canvas.width;
    const height = parent ? parent.offsetHeight : canvas.height;

    // 화면 중심점 (스크린 좌표)
    const screenX = width / 2;
    const screenY = height / 2;

    // 월드 좌표로 변환
    return toWorld(screenX, screenY, scale, offset);
  };

  // Zustand 스토어에서 상태 가져오기
  const {
    walls, rooms, furniture,
    editMode, selectedId,
    setEditMode, setSelectedId,
    addWall, addRoom, addFurniture, updateFurniture, updateWall,
    deleteWall, deleteFurniture, deleteRoom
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


  // 방의 꼭짓점 근처를 클릭했는지 확인하는 함수
  const findNearestRoomVertex = (x: number, y: number, threshold: number = 15) => {
    // 선택된 방이 있을 때만 체크
    if (!selectedId) return null;

    const selectedRoom = rooms.find(r => r.id === selectedId);
    if (!selectedRoom) return null;

    // 각 꼭짓점과의 거리 계산
    for (let i = 0; i < selectedRoom.points.length; i++) {
      const point = selectedRoom.points[i];
      const distance = Math.sqrt(
        Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2)
      );

      // threshold 이내의 거리라면 해당 꼭짓점 반환
      if (distance <= threshold) {
        return { roomId: selectedRoom.id, pointIndex: i };
      }
    }
    return null;
  }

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

    // 0. 가구 선택 우선 처리 (스마트 선택)
    // 문이나 창문 모드가 아닐 때만 실행되도록 조건 추가
    if (editMode !== 'door' && editMode !== 'window') {
      // 🔧 furniture가 undefined이거나 배열이 아닌 경우 방어
      if (furniture && Array.isArray(furniture)) {
        const clickedFurniture = furniture.slice().reverse().find(item => {
          const halfWidth = item.width / 2;
          const halfDepth = item.depth / 2;
          return (
            x >= item.position.x - halfWidth &&
            x <= item.position.x + halfWidth &&
            y >= item.position.y - halfDepth &&
            y <= item.position.y + halfDepth
          );
        });

        if (clickedFurniture) {
          // 가구를 클릭했다면 무조건 선택 모드로 전환하고 드래그 시작
          setEditMode('select');
          setSelectedId(clickedFurniture.id);
          setIsDraggingFurniture(true);
          setDragOffset({
            x: x - clickedFurniture.position.x,
            y: y - clickedFurniture.position.y
          });
          return;
        }
      }
    }

    // 벽 그리기 모드일 때 스냅 적용
    if (editMode === 'wall') {
      const SNAP_THRESHOLD = 25; // [수정됨] 15 → 25: 더 강한 자석 효과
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

    // 문/창문 그리기 모드
    if (editMode === 'door' || editMode === 'window') {
      if (tempOpening) {
        // 해당 벽에 오프닝 추가
        const targetWall = walls.find(w => w.id === tempOpening.wallId);
        if (targetWall) {
          const newOpening: Opening = {
            id: `opening-${Date.now()}`,
            type: tempOpening.type,
            position: tempOpening.position,
            width: tempOpening.width,
          };

          const updatedOpenings = targetWall.openings ? [...targetWall.openings, newOpening] : [newOpening];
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
            const wallOpenings = wall.openings ? [...wall.openings, duplicateOpening] : [duplicateOpening];
            updateWall(wall.id, { openings: wallOpenings });
          });

          // console.log(`✅ 오프닝 추가: 메인 벽 + 겹친 벽 ${overlappingWalls.length}개`);
        }
      }
      return;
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

      // 1.5 문/창문 선택(벽보다 우선순위 높음)
      let clickedOpeningId: string | null = null;

      // 모든 벽을 돌면서 문/창문이 클릭되었는지 확인
      for (const wall of walls) {
        if (!wall.openings) continue;

        for (const opening of wall.openings) {
          const dx = wall.end.x - wall.start.x;
          const dy = wall.end.y - wall.start.y;
          const openingX = wall.start.x + dx * opening.position;
          const openingY = wall.start.y + dy * opening.position;

          // 클릭한 위치와 문/창문 중심 사이의 거리 
          const dist = Math.sqrt(Math.pow(x - openingX, 2) + Math.pow(y - openingY, 2));

          // 25px 이내면 선택된 것으로 간주
          if (dist < 25) {
            clickedOpeningId = opening.id;
            break;
          }
        }
        if (clickedOpeningId) break;
      }

      if (clickedOpeningId) {
        setSelectedId(clickedOpeningId);
        return; // 문/창문을 선택했으면 여기서 끝
      }

      // 2. 방 꼭짓점 선택 (벽 선택보다 먼저 실행)
      // 선택된 방이 없더라도 모든 방의 꼭짓점을 검사하여 리사이징 시작
      for (const room of rooms) {
        for (let i = 0; i < room.points.length; i++) {
          const vertex = room.points[i];
          // 마우스와 꼭짓점 사이의 거리 계산
          const dist = Math.sqrt(Math.pow(x - vertex.x, 2) + Math.pow(y - vertex.y, 2));

          // 20px 이내 클릭 시 (감지 범위)
          if (dist <= 20) {
            console.log("방 꼭짓점 감지됨:", room.name, i);

            setSelectedId(room.id); // 해당 방을 선택 상태로 변경
            setIsResizingRoom(true); // 리사이징 모드 활성화
            setResizingRoomId(room.id); // 리사이징할 방 ID 설정
            setResizingPointIndex(i); // 리사이징할 꼭짓점 인덱스 설정
            return; // 벽 선택 로직으로 넘어가지 않고 여기서 종료
          }
        }
      }

      // 3. 벽 선택 (가구가 선택되지 않았을 때)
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
        // 4. 방 선택 (벽도 선택되지 않았을 때)
        const clickedRoom = rooms.find(room =>
          isPointInPolygon({ x, y }, room.points)
        );

        if (clickedRoom) {
          setSelectedId(clickedRoom.id);
        } else {
          setSelectedId(null);
        }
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

        // [추가됨] 중복 벽 체크
        const isDuplicate = walls.some(existingWall => isSameWall(existingWall, newWall));

        if (isDuplicate) {
          console.log('🔄 중복 벽 감지 - 추가하지 않음:', { start: newWall.start, end: newWall.end });
          alert('이미 같은 위치에 벽이 있습니다!');
          setTempWallPoint(null);
          return;
        }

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

            // 벽 생성 (중복 제거 적용)
            const newWalls: Wall[] = polygonPoints.map((point, index) => {
              const nextPoint = polygonPoints[(index + 1) % polygonPoints.length];
              return {
                id: `wall-${Date.now()}-${index}`,
                start: point,
                end: nextPoint,
                thickness: 15,
                roomId: newRoom.id, // 벽에 방 ID 연결
              };
            });

            // 중복 제거된 벽만 추가
            const mergedWalls = mergeWalls(walls, newWalls);
            const wallsToAdd = mergedWalls.slice(walls.length); // 실제로 추가된 벽만 추출
            wallsToAdd.forEach(wall => addWall(wall));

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

      // 2. 직선 보정 (자석 효과) - 시작점이 있을 때만
      if (tempWallPoint) {
        if (Math.abs(x - tempWallPoint.x) < SNAP_THRESHOLD) x = tempWallPoint.x;
        if (Math.abs(y - tempWallPoint.y) < SNAP_THRESHOLD) y = tempWallPoint.y;
      }

      // 현재 마우스 위치 업데이트 (벽 끝점 미리보기용)
      setTempWallEnd({ x, y });
    } else {
      setTempWallEnd(null);
    }

    // 문/창문 그리기 모드 (미리보기)
    if (editMode === 'door' || editMode === 'window') {
      let nearestWall: Wall | null = null;
      let minDistance = Infinity;
      let projectionPoint: Point2D | null = null;
      let projectionRatio = 0;

      // 가장 가까운 벽 찾기
      walls.forEach(wall => {
        // 점과 선분 사이의 거리 및 투영점 계산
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
        }
        else if (param > 1) {
          xx = wall.end.x;
          yy = wall.end.y;
          param = 1;
        }
        else {
          xx = wall.start.x + param * C;
          yy = wall.start.y + param * D;
        }

        const dx = x - xx;
        const dy = y - yy;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 20 && distance < minDistance) { // 20px 이내
          minDistance = distance;
          nearestWall = wall;
          projectionPoint = { x: xx, y: yy };
          projectionRatio = param;
        }
      });

      if (nearestWall && projectionPoint) {
        setTempOpening({
          wallId: (nearestWall as Wall).id,
          type: editMode,
          position: projectionRatio,
          width: editMode === 'door' ? 90 : 120, // 기본 크기: 문 90cm, 창문 120cm
          point: projectionPoint
        });
      } else {
        setTempOpening(null);
      }
    } else {
      setTempOpening(null);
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

    // 방 크기 조절
    if (isResizingRoom && resizingRoomId && resizingPointIndex !== null) {
      const room = rooms.find(r => r.id === resizingRoomId);
      if (room) {
        const newPoints = [...room.points];
        newPoints[resizingPointIndex] = { x, y };

        // 방의 점들을 업데이트 (useEditorStore에 updateRoom 함수가 있다고 가정)
        const updatedRoom = { ...room, points: newPoints };

        // 스토어 업데이트 (직접 수정)
        useEditorStore.setState(state => ({
          rooms: state.rooms.map(r =>
            r.id === resizingRoomId ? updatedRoom : r
          )
        }));
      }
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

    // 모든 모드 검사가 끝난 후, 공통적으로 커서를 업데이트
    if (!isDraggingRoom && !isDraggingFurniture && !isPanning && !isSpacePressed) {
      const canvas = canvasRef.current;
      let cursorStyle = 'default';

      // 1. 꼭짓점 감지 (가장 우선)
      let isOnVertex = false;
      for (const room of rooms) {
        for (const point of room.points) {
          const dist = Math.sqrt(Math.pow(x - point.x, 2) + Math.pow(y - point.y, 2));
          if (dist <= 20) {
            cursorStyle = 'crosshair';
            isOnVertex = true;
            break;
          }
        }
        if (isOnVertex) break;
      }


      // 2. 가구 감지 (꼭짓점이 아닐 때)
      if (!isOnVertex) {
        // editMode가 문/창문 그리기 모드가 아닐 때만 가구 위에서 move 커서 보여주기
        if (editMode !== 'door' && editMode !== 'window') {
          const hoveredFurniture = furniture.slice().reverse().find(item => {
            const widthPx = item.width; // width는 중심 기준 전체 크기라고 가정
            const depthPx = item.depth;
            const halfW = item.width / 2;
            const halfD = item.depth / 2;

            return (
              x >= item.position.x - halfW &&
              x <= item.position.x + halfW &&
              y >= item.position.y - halfD &&
              y <= item.position.y + halfD
            );
          });
          if (hoveredFurniture) cursorStyle = 'move';
        }

        // 3. 커서 적용
        if (canvas) {
          canvas.style.cursor = cursorStyle;
        }
      }
    }
  };

  // 마우스 업 핸들러
  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsPanning(false);
    setPanStart(null);

    // 방 크기 조절 종료
    if (isResizingRoom) {
      setIsResizingRoom(false);
      setResizingRoomId(null);
      setResizingPointIndex(null);

      // 크기 조절이 끝난 후 연결된 벽도 업데이트 해야 함
      if (resizingRoomId) {
        const room = rooms.find(r => r.id === resizingRoomId);
        if (room) {
          // 방에 연결된 벽들을 찾아서 업데이트
          const roomWalls = walls.filter(w => w.roomId === resizingRoomId);

          roomWalls.forEach((wall, index) => {
            const point = room.points[index];
            const nextPoint = room.points[(index + 1) % room.points.length];

            if (point && nextPoint) {
              updateWall(wall.id, {
                start: point,
                end: nextPoint
              });
            }
          });
        }
      }
    }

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

        // 벽 생성 (사각형, 중복 제거 적용)
        const points = newRoom.points;
        const newWalls: Wall[] = points.map((point, index) => {
          const nextPoint = points[(index + 1) % points.length];
          return {
            id: `wall-${Date.now()}-${index}`,
            start: point,
            end: nextPoint,
            thickness: 15,
            roomId: newRoom.id, // 벽에 방 ID 연결
          };
        });

        // 중복 제거된 벽만 추가
        const mergedWalls = mergeWalls(walls, newWalls);
        const wallsToAdd = mergedWalls.slice(walls.length); // 실제로 추가된 벽만 추출
        wallsToAdd.forEach(wall => addWall(wall));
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
        setTempOpening(null);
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
      // 단, 입력 필드에 포커스가 있을 때는 무시
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        // 입력 필드에 포커스가 있으면 삭제 동작 무시
        const activeElement = document.activeElement;
        if (activeElement && (
          activeElement.tagName === 'INPUT' ||
          activeElement.tagName === 'TEXTAREA'
        )) {
          return; // 입력 필드에서는 삭제 단축키 무시
        }

        // 가구 삭제
        const furnitureItem = furniture.find(f => f.id === selectedId);
        if (furnitureItem) {
          deleteFurniture(selectedId);
          if (onDeleteRef.current) onDeleteRef.current(selectedId);
          setSelectedId(null);
          return;
        }

        // 문/창문 삭제 코드 
        if (selectedId && selectedId.startsWith('opening-')) {
          // 모든 벽을 뒤져서 해당 오프닝이 있는 벽 찾기
          walls.forEach(wall => {
            if (wall.openings && wall.openings.some(o => o.id === selectedId)) {

              // 그 벽에서 해당 오프닝만 쏙 빼기
              const newOpenings = wall.openings.filter(o => o.id !== selectedId);
              updateWall(wall.id, { openings: newOpenings });
            }
          });
          setSelectedId(null);
          return;
        }

        // 방 삭제 (방이 선택된 경우)
        const selectedRoom = rooms.find(r => r.id === selectedId);
        if (selectedRoom) {
          // 1. 해당 방에 속한 모든 벽 삭제
          const roomWalls = walls.filter(w => w.roomId === selectedRoom.id);
          roomWalls.forEach(w => deleteWall(w.id));

          // 방 안에 있는 가구들 찾아서 삭제하가
          // 가구의 위치(items.position)가 방의 다각형(selectedRoom.points) 안에 있는지 확인
          const furnitureInRoom = furniture.filter(item =>
            isPointInPolygon(item.position, selectedRoom.points)
          );

          furnitureInRoom.forEach(item => {
            deleteFurniture(item.id); // 스토어에서 삭제

            // 인벤토리 복구 등을 위해 삭제 콜백도 호출해줘야 함 
            if (onDeleteRef.current) {
              onDeleteRef.current(item.id);
            }
          });

          // 2. 방 삭제 
          deleteRoom(selectedRoom.id);

          if (onDeleteRef.current) onDeleteRef.current(selectedId);
          setSelectedId(null);
          return;
        }

        // 벽 삭제
        const wallItem = walls.find(w => w.id === selectedId);
        if (wallItem) {
          // 이 벽이 방에 속해있는지 확인
          if (wallItem.roomId) {
            const { roomId } = wallItem;
            // 이 방에 속한 다른 벽이 있는지 확인
            const otherWallsInRoom = walls.filter(w => w.roomId === roomId && w.id !== wallItem.id);

            // 이 벽이 마지막 벽이라면, 방도 함께 삭제
            if (otherWallsInRoom.length === 0) {
              deleteRoom(roomId);
            }
          }
          deleteWall(selectedId);
          setSelectedId(null);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, furniture, walls, updateFurniture, deleteFurniture, deleteWall, deleteRoom]);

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
    tempWallEnd, setTempWallEnd,
    tempOpening, setTempOpening,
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
    isResizingRoom,
    resizingRoomId,
    resizingPointIndex,
    getViewCenter, // Export function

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
    updateFurniture, updateWall, deleteFurniture, deleteWall,
    // handleWheel removed (handled internally)
  };
};
