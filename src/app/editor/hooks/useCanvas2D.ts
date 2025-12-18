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

  // 벽 이동(무브)용 상태
  const [isMovingWall, setIsMovingWall] = useState(false);
  const [movingWallId, setMovingWallId] = useState<string | null>(null);
  const [lastMousePos, setLastMousePos] = useState<Point2D | null>(null);
  // 이동 시 딸려올 벽들의 정보
  const [draggingConnections, setDraggingConnections] = useState<{
    start: { wallId: string; pointType: 'start' | 'end' }[];
    end: { wallId: string; pointType: 'start' | 'end' }[];
    mid: { wallId: string; pointType: 'start' | 'end' }[]; // T자 연결 (벽 중간에 붙은 벽들)
  }>({ start: [], end: [], mid: [] });

  // 벽 길이 조절용 상태 (복구됨)
  const [isResizingWall, setIsResizingWall] = useState(false);
  const [connectedWalls, setConnectedWalls] = useState<{ wallId: string; pointType: 'start' | 'end' }[]>([]);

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
    deleteWall, deleteFurniture, deleteRoom,
    saveHistory, undo, redo, history, future // Undo/Redo 기능 추가
  } = useEditorStore();

  // 초기 히스토리 저장 (컴포넌트 마운트 시 한 번만)
  const isInitialHistorySaved = useRef(false);
  useEffect(() => {
    if (!isInitialHistorySaved.current && history.length === 0) {
      saveHistory();
      isInitialHistorySaved.current = true;
    }
  }, [saveHistory, history.length]);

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
      saveHistory(); // 가구 추가 후 히스토리 저장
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

    // 0. 벽 길이 조절 (가장 우선)
    // 선택된 벽이 있고, 그 끝점을 클릭했다면 리사이징 모드 진입
    if (selectedId && !isDraggingFurniture) {
      const selectedWall = walls.find(w => w.id === selectedId);
      if (selectedWall) {
        const SNAP_THRESHOLD = 10;
        let clickedPointType: 'start' | 'end' | null = null;
        let clickedPoint: Point2D | null = null;

        // 시작점 체크
        if (Math.abs(x - selectedWall.start.x) < SNAP_THRESHOLD && Math.abs(y - selectedWall.start.y) < SNAP_THRESHOLD) {
          clickedPointType = 'start';
          clickedPoint = selectedWall.start;
        }
        // 끝점 체크
        else if (Math.abs(x - selectedWall.end.x) < SNAP_THRESHOLD && Math.abs(y - selectedWall.end.y) < SNAP_THRESHOLD) {
          clickedPointType = 'end';
          clickedPoint = selectedWall.end;
        }

        if (clickedPointType && clickedPoint) {
          // 클릭한 점에 모여있는 모든 벽 찾기 (자기 자신 포함)
          const connected: { wallId: string; pointType: 'start' | 'end' }[] = [];
          const EPSILON = 1;

          walls.forEach(w => {
            if (Math.abs(w.start.x - clickedPoint!.x) < EPSILON && Math.abs(w.start.y - clickedPoint!.y) < EPSILON) {
              connected.push({ wallId: w.id, pointType: 'start' });
            }
            if (Math.abs(w.end.x - clickedPoint!.x) < EPSILON && Math.abs(w.end.y - clickedPoint!.y) < EPSILON) {
              connected.push({ wallId: w.id, pointType: 'end' });
            }
          });

          if (connected.length > 0) {
            setIsResizingWall(true);
            setConnectedWalls(connected);
            return; // 리사이징 시작
          }
        }
      }
    }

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

    // 벽 그리기 모드일 때 스냅 적용 (Start Point or End Point)
    if (editMode === 'wall') {
      const SNAP_THRESHOLD = 25;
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

      // 2. 선분 스냅 (Split) - 꼭짓점에 안 붙었을 때
      if (!snapped) {
        for (const wall of walls) {
          // 거리 계산
          const A = x - wall.start.x;
          const B = y - wall.start.y;
          const C = wall.end.x - wall.start.x;
          const D = wall.end.y - wall.start.y;
          const dot = A * C + B * D;
          const len_sq = C * C + D * D;
          let param = -1;
          if (len_sq !== 0) param = dot / len_sq;

          const MARGIN = 0.05;
          if (param > MARGIN && param < 1 - MARGIN) {
            const xx = wall.start.x + param * C;
            const yy = wall.start.y + param * D;
            const dist = Math.sqrt(Math.pow(x - xx, 2) + Math.pow(y - yy, 2));

            if (dist < SNAP_THRESHOLD) {
              // 분할 수행!
              const splitPoint = { x: xx, y: yy };

              // 기존 벽 삭제 & 분할
              deleteWall(wall.id);
              const wall1: Wall = { ...wall, id: `wall-${Date.now()}-1`, end: splitPoint };
              const wall2: Wall = { ...wall, id: `wall-${Date.now()}-2`, start: splitPoint };
              addWall(wall1);
              addWall(wall2);

              // 방 동기화
              if (wall.roomId) {
                const room = rooms.find(r => r.id === wall.roomId);
                if (room) {
                  const pts = room.points;
                  let insertIdx = -1;
                  for (let i = 0; i < pts.length; i++) {
                    const p1 = pts[i];
                    const p2 = pts[(i + 1) % pts.length];
                    const m1 = (Math.abs(p1.x - wall.start.x) < 2 && Math.abs(p1.y - wall.start.y) < 2) &&
                      (Math.abs(p2.x - wall.end.x) < 2 && Math.abs(p2.y - wall.end.y) < 2);
                    const m2 = (Math.abs(p1.x - wall.end.x) < 2 && Math.abs(p1.y - wall.end.y) < 2) &&
                      (Math.abs(p2.x - wall.start.x) < 2 && Math.abs(p2.y - wall.start.y) < 2);
                    if (m1 || m2) {
                      insertIdx = i + 1;
                      break;
                    }
                  }
                  if (insertIdx !== -1) {
                    const newPoints = [...pts];
                    newPoints.splice(insertIdx, 0, splitPoint);
                    useEditorStore.setState(state => ({
                      rooms: state.rooms.map(r => r.id === room.id ? { ...r, points: newPoints } : r)
                    }));
                  }
                }
              }

              x = splitPoint.x;
              y = splitPoint.y;
              snapped = true;
              break;
            }
          }
        }
      }

      // 3. 직선 보정 (자석 효과) - 스냅이 아무것도 안 되었을 때만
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
          saveHistory(); // 문/창문 추가 후 히스토리 저장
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
        setIsMovingWall(true);
        setMovingWallId(clickedWall.id);
        setLastMousePos({ x, y });

        // 연결된 벽 찾기 (topology)
        const connStart: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const connEnd: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const connMid: { wallId: string; pointType: 'start' | 'end' }[] = [];
        const EPSILON = 1; // 작은 오차 범위

        walls.forEach(w => {
          if (w.id === clickedWall.id) return; // 자기 자신 제외

          // Start점에 붙은 벽
          if (Math.abs(w.start.x - clickedWall.start.x) < EPSILON && Math.abs(w.start.y - clickedWall.start.y) < EPSILON) {
            connStart.push({ wallId: w.id, pointType: 'start' });
          }
          if (Math.abs(w.end.x - clickedWall.start.x) < EPSILON && Math.abs(w.end.y - clickedWall.start.y) < EPSILON) {
            connStart.push({ wallId: w.id, pointType: 'end' });
          }

          // End점에 붙은 벽
          if (Math.abs(w.start.x - clickedWall.end.x) < EPSILON && Math.abs(w.start.y - clickedWall.end.y) < EPSILON) {
            connEnd.push({ wallId: w.id, pointType: 'start' });
          }
          if (Math.abs(w.end.x - clickedWall.end.x) < EPSILON && Math.abs(w.end.y - clickedWall.end.y) < EPSILON) {
            connEnd.push({ wallId: w.id, pointType: 'end' });
          }

          // T자 연결 (벽 중간에 붙은 경우) 체크
          // 이미 Start/End에 붙은 경우는 제외해야 중복 이동을 막음
          const isAlreadyConnected =
            connStart.some(c => c.wallId === w.id) ||
            connEnd.some(c => c.wallId === w.id);

          if (!isAlreadyConnected) {
            // w.start가 clickedWall 선분 위에 있는지 확인
            // 점과 선분 거리 계산 로직 재사용
            const checkPointOnSegment = (pt: Point2D) => {
              const APx = pt.x - clickedWall.start.x;
              const APy = pt.y - clickedWall.start.y;
              const ABx = clickedWall.end.x - clickedWall.start.x;
              const ABy = clickedWall.end.y - clickedWall.start.y;

              const dot = APx * ABx + APy * ABy;
              const len_sq = ABx * ABx + ABy * ABy;
              let param = -1;
              if (len_sq !== 0) param = dot / len_sq;

              if (param > 0 + EPSILON && param < 1 - EPSILON) { // 끝점 제외, 내부만
                const xx = clickedWall.start.x + param * ABx;
                const yy = clickedWall.start.y + param * ABy;
                const dist = Math.sqrt(Math.pow(pt.x - xx, 2) + Math.pow(pt.y - yy, 2));
                return dist < EPSILON;
              }
              return false;
            };

            if (checkPointOnSegment(w.start)) {
              connMid.push({ wallId: w.id, pointType: 'start' });
            }
            if (checkPointOnSegment(w.end)) {
              connMid.push({ wallId: w.id, pointType: 'end' });
            }
          }
        });

        setDraggingConnections({ start: connStart, end: connEnd, mid: connMid });
        return;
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
        saveHistory(); // 벽 생성 후 히스토리 저장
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
            saveHistory(); // 방 생성 후 히스토리 저장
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

    // 벽 길이 조절 (Endpoint Dragging)
    if (isResizingWall && connectedWalls.length > 0) {
      const SNAP_THRESHOLD = 15;
      let newX = x;
      let newY = y;

      // 스냅: 다른 벽의 끝점들 (현재 움직이는 점들은 제외)
      for (const wall of walls) {
        const isMovingStart = connectedWalls.some(cw => cw.wallId === wall.id && cw.pointType === 'start');
        const isMovingEnd = connectedWalls.some(cw => cw.wallId === wall.id && cw.pointType === 'end');

        // 움직이지 않는 점에만 스냅
        if (!isMovingStart) {
          if (Math.abs(x - wall.start.x) < SNAP_THRESHOLD && Math.abs(y - wall.start.y) < SNAP_THRESHOLD) {
            newX = wall.start.x;
            newY = wall.start.y;
            break;
          }
        }
        if (!isMovingEnd) {
          if (Math.abs(x - wall.end.x) < SNAP_THRESHOLD && Math.abs(y - wall.end.y) < SNAP_THRESHOLD) {
            newX = wall.end.x;
            newY = wall.end.y;
            break;
          }
        }
      }

      // 연결된 모든 벽 포인트 업데이트
      const pointsToMove: { oldX: number, oldY: number, newX: number, newY: number }[] = [];

      connectedWalls.forEach(info => {
        const wall = walls.find(w => w.id === info.wallId);
        if (wall) {
          const oldPoint = wall[info.pointType];
          pointsToMove.push({
            oldX: oldPoint.x,
            oldY: oldPoint.y,
            newX: newX,
            newY: newY
          });

          updateWall(info.wallId, {
            [info.pointType]: { x: newX, y: newY }
          });
        }
      });

      // [방 동기화] 한 번에 스토어 업데이트
      if (pointsToMove.length > 0) {
        useEditorStore.setState(state => ({
          rooms: state.rooms.map(room => {
            let newPoints = [...room.points];
            let changed = false;

            newPoints = newPoints.map(p => {
              const moveInfo = pointsToMove.find(m =>
                Math.abs(p.x - m.oldX) < 2 && Math.abs(p.y - m.oldY) < 2
              );

              if (moveInfo) {
                changed = true;
                return { x: moveInfo.newX, y: moveInfo.newY };
              }
              return p;
            });

            return changed ? { ...room, points: newPoints } : room;
          })
        }));
      }
      return;
    }

    // 벽 통째로 이동 (Move Wall)
    if (isMovingWall && movingWallId && lastMousePos) {
      let dx = x - lastMousePos.x;
      let dy = y - lastMousePos.y;

      const targetWall = walls.find(w => w.id === movingWallId);
      if (targetWall) {
        // [스냅] 이동 중 그리드 스냅 또는 축 스냅 적용
        const GRID_SNAP = 10; // 10cm 단위로 스냅

        // 현재 벽의 시작점을 기준으로 스냅된 목표 위치 계산
        const currentTargetStartX = targetWall.start.x + dx;
        const currentTargetStartY = targetWall.start.y + dy;

        const snappedStartX = Math.round(currentTargetStartX / GRID_SNAP) * GRID_SNAP;
        const snappedStartY = Math.round(currentTargetStartY / GRID_SNAP) * GRID_SNAP;

        // 실제 적용할 dx, dy 재계산 (스냅된 위치로 가기 위한)
        // 이전에 계산된 dx, dy를 직접 스냅하는 대신, 목표 위치를 스냅하고 그 차이를 사용
        const effectiveDx = snappedStartX - targetWall.start.x;
        const effectiveDy = snappedStartY - targetWall.start.y;

        // 1. 메인 벽 이동
        updateWall(movingWallId, {
          start: { x: targetWall.start.x + effectiveDx, y: targetWall.start.y + effectiveDy },
          end: { x: targetWall.end.x + effectiveDx, y: targetWall.end.y + effectiveDy }
        });

        // 2. Start 점에 연결된 벽들 이동
        draggingConnections.start.forEach(conn => {
          const w = walls.find(wall => wall.id === conn.wallId);
          if (w) {
            const currentPoint = w[conn.pointType];
            updateWall(conn.wallId, {
              [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
            });
          }
        });

        // 3. End 점에 연결된 벽들 이동
        draggingConnections.end.forEach(conn => {
          const w = walls.find(wall => wall.id === conn.wallId);
          if (w) {
            const currentPoint = w[conn.pointType];
            updateWall(conn.wallId, {
              [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
            });
          }
        });

        // 4. Mid(T자)에 연결된 벽들 이동
        draggingConnections.mid.forEach(conn => {
          const w = walls.find(wall => wall.id === conn.wallId);
          if (w) {
            const currentPoint = w[conn.pointType];
            updateWall(conn.wallId, {
              [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
            });
          }
        });

        // [방 동기화] 배치 업데이트 (Batch Update)
        // 모든 이동할 점들을 수집
        const pointsToMove: { oldX: number, oldY: number, newX: number, newY: number }[] = [];
        const addMovePoint = (point: Point2D, dx: number, dy: number) => {
          // 중복 제거 없음 (단순 추가). 좌표값이 같으면 어차피 같이 움직임.
          pointsToMove.push({
            oldX: point.x,
            oldY: point.y,
            newX: point.x + dx,
            newY: point.y + dy
          });
        };

        // 1. 메인 벽 점들
        addMovePoint(targetWall.start, effectiveDx, effectiveDy);
        addMovePoint(targetWall.end, effectiveDx, effectiveDy);

        // 2. 연결된 벽 점들
        [...draggingConnections.start, ...draggingConnections.end, ...draggingConnections.mid].forEach(conn => {
          const w = walls.find(wall => wall.id === conn.wallId);
          if (w) {
            addMovePoint(w[conn.pointType], effectiveDx, effectiveDy);
          }
        });

        // 3. 업데이트 실행
        if (pointsToMove.length > 0) {
          useEditorStore.setState(state => ({
            rooms: state.rooms.map(room => {
              let newPoints = [...room.points];
              let changed = false;

              newPoints = newPoints.map(p => {
                const moveInfo = pointsToMove.find(m =>
                  Math.abs(p.x - m.oldX) < 2 && Math.abs(p.y - m.oldY) < 2
                );

                if (moveInfo) {
                  changed = true;
                  return { x: moveInfo.newX, y: moveInfo.newY };
                }
                return p;
              });

              return changed ? { ...room, points: newPoints } : room;
            })
          }));
        }
      }

      setLastMousePos({ x, y });
      return;
    }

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
        if (e.shiftKey) {
          // [Shift key] 45도 단위로 각도 스냅
          const dx = x - tempWallPoint.x;
          const dy = y - tempWallPoint.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          const snappedAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4); // 45도(PI/4) 단위 반올림

          x = tempWallPoint.x + Math.cos(snappedAngle) * dist;
          y = tempWallPoint.y + Math.sin(snappedAngle) * dist;
        } else {
          // 기본 축 스냅 (수직/수평)
          if (Math.abs(x - tempWallPoint.x) < SNAP_THRESHOLD) x = tempWallPoint.x;
          if (Math.abs(y - tempWallPoint.y) < SNAP_THRESHOLD) y = tempWallPoint.y;
        }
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

    // 벽 이동 종료
    if (isMovingWall) {
      // [벽 접착] 이동 종료 시, 주변 벽과 가까우면 붙이기 (Snap & Merge)
      const SNAP_THRESHOLD = 15;
      const wallsToMerge = [movingWallId, ...draggingConnections.start.map(c => c.wallId), ...draggingConnections.end.map(c => c.wallId), ...draggingConnections.mid.map(c => c.wallId)];
      const uniqueWalls = Array.from(new Set(wallsToMerge)).filter(id => id !== null) as string[];

      uniqueWalls.forEach(id => {
        const wall = walls.find(w => w.id === id);
        if (!wall) return;

        // 나와 연결되지 않은 다른 벽들의 포인트 수집
        const otherPoints: Point2D[] = [];
        walls.forEach(w => {
          if (!uniqueWalls.includes(w.id)) {
            otherPoints.push(w.start);
            otherPoints.push(w.end);
          }
        });

        let newStart: Point2D | null = null;
        let newEnd: Point2D | null = null;

        // Start 점 체크
        for (const p of otherPoints) {
          if (Math.abs(wall.start.x - p.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - p.y) < SNAP_THRESHOLD) {
            newStart = p;
            break;
          }
        }
        // End 점 체크
        for (const p of otherPoints) {
          if (Math.abs(wall.end.x - p.x) < SNAP_THRESHOLD && Math.abs(wall.end.y - p.y) < SNAP_THRESHOLD) {
            newEnd = p;
            break;
          }
        }

        if (newStart || newEnd) {
          updateWall(id, {
            start: newStart || wall.start,
            end: newEnd || wall.end
          });

          // 방 동기화 (Snap된 위치로)
          if (wall.roomId) {
            const room = rooms.find(r => r.id === wall.roomId);
            if (room) {
              let newPoints = [...room.points];
              let changed = false;
              if (newStart) {
                const old = wall.start;
                newPoints = newPoints.map(p => {
                  if (Math.abs(p.x - old.x) < 2 && Math.abs(p.y - old.y) < 2) {
                    changed = true;
                    return newStart!;
                  }
                  return p;
                });
              }
              if (newEnd) {
                const old = wall.end;
                newPoints = newPoints.map(p => {
                  if (Math.abs(p.x - old.x) < 2 && Math.abs(p.y - old.y) < 2) {
                    changed = true;
                    return newEnd!;
                  }
                  return p;
                });
              }
              if (changed) {
                useEditorStore.setState(state => ({
                  rooms: state.rooms.map(r => r.id === room.id ? { ...r, points: newPoints } : r)
                }));
              }
            }
          }
        }
      });

      setIsMovingWall(false);
      setMovingWallId(null);
      setLastMousePos(null);
      setDraggingConnections({ start: [], end: [], mid: [] });
      saveHistory(); // 벽 이동 후 히스토리 저장
    }

    // 벽 길이 조절 종료
    if (isResizingWall) {
      // 1. [End-to-End Snap] & [Segment Split Snap]
      const SNAP_THRESHOLD = 15;
      const uniqueWalls = Array.from(new Set(connectedWalls.map(c => c.wallId)));

      uniqueWalls.forEach(id => {
        // 루프 돌 때마다 최신 벽 정보를 가져옴 (벽이 분할되어 삭제되었을 수 있으므로)
        const wall = useEditorStore.getState().walls.find(w => w.id === id);
        if (!wall) return;

        // 나와 연결되지 않은 다른 벽들의 포인트 수집 (최신 상태 기준)
        const currentWalls = useEditorStore.getState().walls;
        const otherWalls = currentWalls.filter(w => !uniqueWalls.includes(w.id));

        let newStart: Point2D | null = null;
        let newEnd: Point2D | null = null;

        // --- A. 끝점 스냅 체크 ---
        // Start 점
        for (const other of otherWalls) {
          if (Math.abs(wall.start.x - other.start.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - other.start.y) < SNAP_THRESHOLD) { newStart = other.start; break; }
          if (Math.abs(wall.start.x - other.end.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - other.end.y) < SNAP_THRESHOLD) { newStart = other.end; break; }
        }
        // End 점
        for (const other of otherWalls) {
          if (Math.abs(wall.end.x - other.start.x) < SNAP_THRESHOLD && Math.abs(wall.end.y - other.start.y) < SNAP_THRESHOLD) { newEnd = other.start; break; }
          if (Math.abs(wall.end.x - other.end.x) < SNAP_THRESHOLD && Math.abs(wall.end.y - other.end.y) < SNAP_THRESHOLD) { newEnd = other.end; break; }
        }

        // --- B. 선분 스냅 (Split) 체크 ---
        // (끝점 스냅이 안 된 경우에만)
        const trySplitAndSnap = (point: Point2D): Point2D | null => {
          for (const other of otherWalls) {
            // 점과 선분 사이 거리 계산 (Geometry 유틸 등 사용 권장하지만 여기선 인라인)
            const A = point.x - other.start.x;
            const B = point.y - other.start.y;
            const C = other.end.x - other.start.x;
            const D = other.end.y - other.start.y;
            const dot = A * C + B * D;
            const len_sq = C * C + D * D;
            let param = -1;
            if (len_sq !== 0) param = dot / len_sq;

            const MARGIN = 0.05; // 양 끝점 근처는 제외
            if (param > MARGIN && param < 1 - MARGIN) {
              const xx = other.start.x + param * C;
              const yy = other.start.y + param * D;
              const dist = Math.sqrt(Math.pow(point.x - xx, 2) + Math.pow(point.y - yy, 2));

              if (dist < SNAP_THRESHOLD) {
                // 분할 지점
                const splitPoint = { x: xx, y: yy };

                // 1. 타겟 벽 분할 (삭제 후 2개 추가)
                deleteWall(other.id);

                const wall1: Wall = { ...other, id: `wall-${Date.now()}-1`, end: splitPoint };
                const wall2: Wall = { ...other, id: `wall-${Date.now()}-2`, start: splitPoint };

                addWall(wall1);
                addWall(wall2);

                // 2. 타겟 방에 점 추가
                if (other.roomId) {
                  const room = rooms.find(r => r.id === other.roomId);
                  if (room) {
                    // 삽입 위치 찾기
                    const pts = room.points;
                    let insertIdx = -1;
                    for (let i = 0; i < pts.length; i++) {
                      const p1 = pts[i];
                      const p2 = pts[(i + 1) % pts.length];
                      // p1-p2 선분이 other 벽인지 확인
                      const m1 = (Math.abs(p1.x - other.start.x) < 2 && Math.abs(p1.y - other.start.y) < 2) &&
                        (Math.abs(p2.x - other.end.x) < 2 && Math.abs(p2.y - other.end.y) < 2);
                      const m2 = (Math.abs(p1.x - other.end.x) < 2 && Math.abs(p1.y - other.end.y) < 2) &&
                        (Math.abs(p2.x - other.start.x) < 2 && Math.abs(p2.y - other.start.y) < 2);
                      if (m1 || m2) {
                        insertIdx = i + 1;
                        break;
                      }
                    }

                    if (insertIdx !== -1) {
                      const newPoints = [...pts];
                      newPoints.splice(insertIdx, 0, splitPoint);
                      useEditorStore.setState(state => ({
                        rooms: state.rooms.map(r => r.id === room.id ? { ...r, points: newPoints } : r)
                      }));
                    }
                  }
                }
                return splitPoint;
              }
            }
          }
          return null;
        };

        if (!newStart) {
          const splitPoint = trySplitAndSnap(wall.start);
          if (splitPoint) newStart = splitPoint;
        }
        if (!newEnd) {
          const splitPoint = trySplitAndSnap(wall.end);
          if (splitPoint) newEnd = splitPoint;
        }

        // --- C. 업데이트 적용 ---
        if (newStart || newEnd) {
          const updatedStart = newStart || wall.start;
          const updatedEnd = newEnd || wall.end;

          if (updatedStart.x !== wall.start.x || updatedStart.y !== wall.start.y ||
            updatedEnd.x !== wall.end.x || updatedEnd.y !== wall.end.y) {

            updateWall(id, { start: updatedStart, end: updatedEnd });

            // 방 동기화 (내 벽)
            if (wall.roomId) {
              const room = rooms.find(r => r.id === wall.roomId);
              if (room) {
                let newPoints = [...room.points];
                let changed = false;
                if (newStart) {
                  const old = wall.start;
                  newPoints = newPoints.map(p => {
                    if (Math.abs(p.x - old.x) < 2 && Math.abs(p.y - old.y) < 2) {
                      changed = true;
                      return newStart!;
                    }
                    return p;
                  });
                }
                if (newEnd) {
                  const old = wall.end;
                  newPoints = newPoints.map(p => {
                    if (Math.abs(p.x - old.x) < 2 && Math.abs(p.y - old.y) < 2) {
                      changed = true;
                      return newEnd!;
                    }
                    return p;
                  });
                }
                if (changed) {
                  useEditorStore.setState(state => ({
                    rooms: state.rooms.map(r => r.id === room.id ? { ...r, points: newPoints } : r)
                  }));
                }
              }
            }
          }
        }
      });

      setIsResizingWall(false);
      setConnectedWalls([]);
      saveHistory(); // 벽 길이 조절 후 히스토리 저장
    }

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
      saveHistory(); // 방 크기 조절 후 히스토리 저장
    }

    // 가구 드래그 종료
    if (isDraggingFurniture) {
      setIsDraggingFurniture(false);
      saveHistory(); // 가구 이동 후 히스토리 저장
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
      saveHistory(); // 방 생성 후 히스토리 저장
    }
  };

  // 키보드 이벤트 (회전, 삭제, Undo/Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Undo (Ctrl+Z)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Redo (Ctrl+Shift+Z 또는 Ctrl+Y)
      if (((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z') ||
        ((e.ctrlKey || e.metaKey) && e.key === 'y')) {
        e.preventDefault();
        redo();
        return;
      }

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
          saveHistory(); // 회전 후 히스토리 저장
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
          saveHistory(); // 삭제 후 히스토리 저장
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
          saveHistory(); // 삭제 후 히스토리 저장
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
          saveHistory(); // 삭제 후 히스토리 저장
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
          saveHistory(); // 삭제 후 히스토리 저장
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, furniture, walls, updateFurniture, deleteFurniture, deleteWall, deleteRoom, undo, redo, saveHistory]);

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
