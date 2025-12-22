import { useEffect, useRef } from 'react';
import { useEditorStore, Point2D, Wall, Room } from '@/store/editorStore';
import { toWorld, isPointInPolygon } from '../utils/geometry';
import { mergeWalls } from '../utils/wallDeduplication';

// 분리된 훅들 import
import { useCanvasState } from './useCanvasState';
import { useWallDrawing } from './useWallDrawing';
import { useRoomDrawing } from './useRoomDrawing';
import { useFurnitureManagement } from './useFurnitureManagement';
import { useOpeningManagement } from './useOpeningManagement';
import { useKeyboardControls } from './useKeyboardControls';
import { useClosedSpaceDetection } from './useClosedSpaceDetection';
import { reconcileRooms } from '../utils/roomReconciliation';

/**
 * 메인 캔버스 2D 훅
 * 모든 하위 훅들을 통합하여 캔버스 에디터 기능 제공
 */
export const useCanvas2D = (onDelete?: (id: string) => void) => {
    // 1. 캔버스 상태 (줌/팬)
    const canvasState = useCanvasState();

    // 2. 벽 그리기
    const wallDrawing = useWallDrawing();

    // 3. 방 그리기
    const roomDrawing = useRoomDrawing();

    // 4. 가구 관리
    const furnitureManagement = useFurnitureManagement();

    // 5. 문/창문 관리
    const openingManagement = useOpeningManagement();

    // 6. 닫힌 공간 감지
    const closedSpaceDetection = useClosedSpaceDetection();

    // Zustand 스토어
    const {
        walls,
        rooms,
        furniture,
        editMode,
        selectedId,
        setEditMode,
        setSelectedId,
        addWall,
        addRoom,
        addFurniture,
        updateWall,
        updateFurniture,
        deleteFurniture,
        deleteWall,
        deleteRoom,
        saveHistory,
        history,
    } = useEditorStore();

    // 초기 히스토리 저장
    const isInitialHistorySaved = useRef(false);
    useEffect(() => {
        if (!isInitialHistorySaved.current && history.length === 0) {
            saveHistory();
            isInitialHistorySaved.current = true;
        }
    }, [saveHistory, history.length]);

    // 6. 키보드 단축키
    useKeyboardControls(
        selectedId,
        setSelectedId,
        onDelete,
        () => {
            // Escape 핸들러
            wallDrawing.setTempWallPoint(null);
            openingManagement.setTempOpening(null);
            roomDrawing.setIsDraggingRoom(false);
            roomDrawing.setRoomStartPoint(null);
            roomDrawing.setRoomEndPoint(null);
            roomDrawing.setPolygonPoints([]);
            furnitureManagement.setIsDraggingFurniture(false);
        },
        (id) => {
            // 회전 핸들러
            furnitureManagement.rotateFurniture(id);
        }
    );

    // 7. Space 키 이벤트 (팬 모드)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' && !e.repeat) {
                canvasState.setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                canvasState.setIsSpacePressed(false);
                canvasState.setIsPanning(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // 8. 휠 줌 핸들러
    useEffect(() => {
        const canvas = canvasState.canvasRef.current;
        if (!canvas) return;

        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            const zoomSensitivity = 0.001;
            const delta = -e.deltaY * zoomSensitivity;
            const newScale = Math.min(Math.max(0.1, canvasState.scale + delta), 5);

            const rect = canvas.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            const worldX = (mouseX - canvasState.offset.x) / canvasState.scale;
            const worldY = (mouseY - canvasState.offset.y) / canvasState.scale;

            const newOffset = {
                x: mouseX - worldX * newScale,
                y: mouseY - worldY * newScale,
            };

            canvasState.setScale(newScale);
            canvasState.setOffset(newOffset);
        };

        canvas.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            canvas.removeEventListener('wheel', handleWheel);
        };
    }, [canvasState.scale, canvasState.offset]);

    // ==================== 마우스 이벤트 핸들러 ====================

    /**
     * 드롭 핸들러 (가구 배치)
     */
    const handleDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
        const canvas = canvasState.canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const worldPos = toWorld(screenX, screenY, canvasState.scale, canvasState.offset);

        const newFurniture = furnitureManagement.handleFurnitureDrop(e, worldPos);
        if (newFurniture) {
            setEditMode('select');
            setSelectedId(newFurniture.id);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLCanvasElement>) => {
        e.preventDefault();
    };

    /**
     * 마우스 다운 핸들러
     */
    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasState.canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;

        // 팬 기능 (Space 키 또는 휠 클릭)
        if (canvasState.isSpacePressed || e.button === 1) {
            canvasState.setIsPanning(true);
            canvasState.setPanStart({ x: screenX, y: screenY });
            return;
        }

        let { x, y } = toWorld(screenX, screenY, canvasState.scale, canvasState.offset);

        // 벽 길이 조절 (가장 우선)
        if (selectedId && !furnitureManagement.isDraggingFurniture) {
            const selectedWall = walls.find(w => w.id === selectedId);
            if (selectedWall) {
                const SNAP_THRESHOLD = 10;
                let clickedPointType: 'start' | 'end' | null = null;
                let clickedPoint: Point2D | null = null;

                if (Math.abs(x - selectedWall.start.x) < SNAP_THRESHOLD && Math.abs(y - selectedWall.start.y) < SNAP_THRESHOLD) {
                    clickedPointType = 'start';
                    clickedPoint = selectedWall.start;
                } else if (Math.abs(x - selectedWall.end.x) < SNAP_THRESHOLD && Math.abs(y - selectedWall.end.y) < SNAP_THRESHOLD) {
                    clickedPointType = 'end';
                    clickedPoint = selectedWall.end;
                }

                if (clickedPointType && clickedPoint) {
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
                        wallDrawing.setIsResizingWall(true);
                        wallDrawing.setConnectedWalls(connected);
                        return;
                    }
                }
            }
        }

        // 가구 선택 우선 처리
        if (editMode !== 'door' && editMode !== 'window') {
            const clickedFurniture = furnitureManagement.findClickedFurniture(x, y);
            if (clickedFurniture) {
                setEditMode('select');
                setSelectedId(clickedFurniture.id);
                furnitureManagement.startDraggingFurniture(clickedFurniture.id, { x, y });
                return;
            }
        }

        // 벽 그리기 모드 - 스냅 적용
        if (editMode === 'wall') {
            const snapped = wallDrawing.snapToWallEndpoint(x, y);
            x = snapped.x;
            y = snapped.y;

            // 선분 스냅 체크
            const segmentSnap = wallDrawing.snapToWallSegment(x, y);
            if (segmentSnap.shouldSplit && segmentSnap.targetWall) {
                const wall = segmentSnap.targetWall;
                const splitPoint = segmentSnap.point;

                deleteWall(wall.id);
                const wall1: Wall = { ...wall, id: `wall-${Date.now()}-1`, end: splitPoint };
                const wall2: Wall = { ...wall, id: `wall-${Date.now()}-2`, start: splitPoint };
                addWall(wall1);
                addWall(wall2);

                // 🆕 방 동기화 (Reconciliation)
                const currentWalls = useEditorStore.getState().walls;
                const currentRooms = useEditorStore.getState().rooms;

                const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, currentRooms);

                if (roomsToDelete.length > 0) roomsToDelete.forEach(id => deleteRoom(id));
                if (roomsToCreate.length > 0) roomsToCreate.forEach(r => addRoom(r));
                if (roomsToUpdate.length > 0) {
                    useEditorStore.setState(state => ({
                        rooms: state.rooms.map(r => {
                            const updated = roomsToUpdate.find(u => u.id === r.id);
                            return updated ? updated : r;
                        })
                    }));
                }
                if (wallUpdates.length > 0) wallUpdates.forEach(u => updateWall(u.wallId, { roomId: u.roomId }));

                x = splitPoint.x;
                y = splitPoint.y;
            } else if (!wallDrawing.tempWallPoint) {
                // 축 스냅
                const axisSnapped = wallDrawing.snapToAxis(x, y, wallDrawing.tempWallPoint);
                x = axisSnapped.x;
                y = axisSnapped.y;
            }
        }

        // 문/창문 그리기 모드
        if (editMode === 'door' || editMode === 'window') {
            openingManagement.placeOpening();
            return;
        }

        const point: Point2D = { x, y };

        // 선택 모드
        if (editMode === 'select') {
            // 가구 선택
            const clickedFurniture = furnitureManagement.findClickedFurniture(x, y);
            if (clickedFurniture) {
                setSelectedId(clickedFurniture.id);
                furnitureManagement.startDraggingFurniture(clickedFurniture.id, { x, y });
                return;
            }

            // 문/창문 선택
            const clickedOpeningId = openingManagement.findClickedOpening(x, y);
            if (clickedOpeningId) {
                setSelectedId(clickedOpeningId);
                return;
            }

            // 방 꼭짓점 선택
            for (const room of rooms) {
                for (let i = 0; i < room.points.length; i++) {
                    const vertex = room.points[i];
                    const dist = Math.sqrt(Math.pow(x - vertex.x, 2) + Math.pow(y - vertex.y, 2));

                    if (dist <= 20) {
                        setSelectedId(room.id);
                        roomDrawing.setIsResizingRoom(true);
                        roomDrawing.setResizingRoomId(room.id);
                        roomDrawing.setResizingPointIndex(i);
                        return;
                    }
                }
            }

            // 벽 선택
            const clickedWall = walls.find(wall => {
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
                } else if (param > 1) {
                    xx = wall.end.x;
                    yy = wall.end.y;
                } else {
                    xx = wall.start.x + param * C;
                    yy = wall.start.y + param * D;
                }

                const dx = x - xx;
                const dy = y - yy;
                const distance = Math.sqrt(dx * dx + dy * dy);

                return distance < 10;
            });

            if (clickedWall) {
                setSelectedId(clickedWall.id);
                wallDrawing.setIsMovingWall(true);
                wallDrawing.setMovingWallId(clickedWall.id);
                wallDrawing.setLastMousePos({ x, y });
                wallDrawing.setDraggingConnections(wallDrawing.findConnectedWalls(clickedWall));
                return;
            }

            // 방 선택
            const clickedRoom = rooms.find(room => isPointInPolygon({ x, y }, room.points));
            if (clickedRoom) {
                setSelectedId(clickedRoom.id);
            } else {
                setSelectedId(null);
            }
        }

        // 벽 그리기
        if (editMode === 'wall') {
            if (!wallDrawing.tempWallPoint) {
                wallDrawing.setTempWallPoint(point);
            } else {
                wallDrawing.createWall(wallDrawing.tempWallPoint, point);
                wallDrawing.setTempWallPoint(null);
            }
        }

        // 방 그리기
        if (editMode === 'room') {
            if (roomDrawing.isPolygonMode) {
                const snappedPoint = roomDrawing.snapPolygonPoint(x, y);

                if (roomDrawing.polygonPoints.length === 0) {
                    roomDrawing.setPolygonPoints([snappedPoint]);
                } else {
                    if (roomDrawing.shouldClosePolygon(snappedPoint)) {
                        const newRoom = roomDrawing.createPolygonRoom(roomDrawing.polygonPoints);
                        if (newRoom) {
                            const newWalls: Wall[] = roomDrawing.polygonPoints.map((point, index) => {
                                const nextPoint = roomDrawing.polygonPoints[(index + 1) % roomDrawing.polygonPoints.length];
                                return {
                                    id: `wall-${Date.now()}-${index}`,
                                    start: point,
                                    end: nextPoint,
                                    thickness: 15,
                                    roomId: newRoom.id,
                                };
                            });

                            const mergedWalls = mergeWalls(walls, newWalls);
                            const wallsToAdd = mergedWalls.slice(walls.length);
                            wallsToAdd.forEach(wall => addWall(wall));

                            // 🆕 방 동기화 (Reconciliation)
                            const currentWalls = useEditorStore.getState().walls;
                            const currentRooms = useEditorStore.getState().rooms;

                            const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, currentRooms);

                            if (roomsToDelete.length > 0) roomsToDelete.forEach(id => deleteRoom(id));
                            if (roomsToCreate.length > 0) roomsToCreate.forEach(r => addRoom(r));
                            if (roomsToUpdate.length > 0) {
                                useEditorStore.setState(state => ({
                                    rooms: state.rooms.map(r => {
                                        const updated = roomsToUpdate.find(u => u.id === r.id);
                                        return updated ? updated : r;
                                    })
                                }));
                            }
                            if (wallUpdates.length > 0) wallUpdates.forEach(u => updateWall(u.wallId, { roomId: u.roomId }));

                            saveHistory(); // 방과 벽 생성 후 히스토리 저장
                        }
                        roomDrawing.setPolygonPoints([]);
                    } else {
                        roomDrawing.setPolygonPoints([...roomDrawing.polygonPoints, snappedPoint]);
                    }
                }
            } else {
                roomDrawing.setIsDraggingRoom(true);
                roomDrawing.setRoomStartPoint(point);
                roomDrawing.setRoomEndPoint(point);
            }
        }
    };

    /**
     * 마우스 이동 핸들러
     */
    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasState.canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;

        // 팬 이동
        if (canvasState.isPanning && canvasState.panStart) {
            const dx = screenX - canvasState.panStart.x;
            const dy = screenY - canvasState.panStart.y;
            canvasState.setOffset({
                x: canvasState.offset.x + dx,
                y: canvasState.offset.y + dy,
            });
            canvasState.setPanStart({ x: screenX, y: screenY });
            return;
        }

        let { x, y } = toWorld(screenX, screenY, canvasState.scale, canvasState.offset);

        // 벽 길이 조절
        if (wallDrawing.isResizingWall && wallDrawing.connectedWalls.length > 0) {
            const SNAP_THRESHOLD = 15;
            let newX = x;
            let newY = y;

            for (const wall of walls) {
                const isMovingStart = wallDrawing.connectedWalls.some(cw => cw.wallId === wall.id && cw.pointType === 'start');
                const isMovingEnd = wallDrawing.connectedWalls.some(cw => cw.wallId === wall.id && cw.pointType === 'end');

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

            const pointsToMove: { oldX: number, oldY: number, newX: number, newY: number }[] = [];

            wallDrawing.connectedWalls.forEach(info => {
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

            // 방 동기화 (roomId 기반)
            const affectedRoomIds = new Set<string>();
            wallDrawing.connectedWalls.forEach(info => {
                const wall = walls.find(w => w.id === info.wallId);
                if (wall?.roomId) affectedRoomIds.add(wall.roomId);
            });

            if (affectedRoomIds.size > 0) {
                useEditorStore.setState(state => ({
                    rooms: state.rooms.map(room => {
                        if (!affectedRoomIds.has(room.id)) return room;

                        // 해당 방의 모든 벽 찾기
                        const roomWalls = walls.filter(w => w.roomId === room.id);

                        // 벽들의 끝점으로 방의 점 재구성
                        const newPoints: Point2D[] = [];
                        const visited = new Set<string>();

                        if (roomWalls.length > 0) {
                            let currentWall = roomWalls[0];
                            let currentPoint = currentWall.start;
                            newPoints.push({ ...currentPoint });
                            visited.add(currentWall.id);

                            while (visited.size < roomWalls.length) {
                                const nextWall = roomWalls.find(w => {
                                    if (visited.has(w.id)) return false;
                                    const EPSILON = 5;
                                    return (Math.abs(w.start.x - currentPoint.x) < EPSILON && Math.abs(w.start.y - currentPoint.y) < EPSILON) ||
                                        (Math.abs(w.end.x - currentPoint.x) < EPSILON && Math.abs(w.end.y - currentPoint.y) < EPSILON);
                                });

                                if (!nextWall) break;
                                visited.add(nextWall.id);

                                const EPSILON = 5;
                                if (Math.abs(nextWall.start.x - currentPoint.x) < EPSILON && Math.abs(nextWall.start.y - currentPoint.y) < EPSILON) {
                                    currentPoint = nextWall.end;
                                } else {
                                    currentPoint = nextWall.start;
                                }

                                newPoints.push({ ...currentPoint });
                            }

                            if (newPoints.length > 1) {
                                newPoints.pop();
                            }
                        }

                        return newPoints.length >= 3 ? { ...room, points: newPoints } : room;
                    })
                }));
            }
            return;
        }

        // 벽 통째로 이동
        if (wallDrawing.isMovingWall && wallDrawing.movingWallId && wallDrawing.lastMousePos) {
            let dx = x - wallDrawing.lastMousePos.x;
            let dy = y - wallDrawing.lastMousePos.y;

            const targetWall = walls.find(w => w.id === wallDrawing.movingWallId);
            if (targetWall) {
                const GRID_SNAP = 10;

                const currentTargetStartX = targetWall.start.x + dx;
                const currentTargetStartY = targetWall.start.y + dy;

                const snappedStartX = Math.round(currentTargetStartX / GRID_SNAP) * GRID_SNAP;
                const snappedStartY = Math.round(currentTargetStartY / GRID_SNAP) * GRID_SNAP;

                const effectiveDx = snappedStartX - targetWall.start.x;
                const effectiveDy = snappedStartY - targetWall.start.y;

                updateWall(wallDrawing.movingWallId, {
                    start: { x: targetWall.start.x + effectiveDx, y: targetWall.start.y + effectiveDy },
                    end: { x: targetWall.end.x + effectiveDx, y: targetWall.end.y + effectiveDy }
                });

                wallDrawing.draggingConnections.start.forEach(conn => {
                    const w = walls.find(wall => wall.id === conn.wallId);
                    if (w) {
                        const currentPoint = w[conn.pointType];
                        updateWall(conn.wallId, {
                            [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
                        });
                    }
                });

                wallDrawing.draggingConnections.end.forEach(conn => {
                    const w = walls.find(wall => wall.id === conn.wallId);
                    if (w) {
                        const currentPoint = w[conn.pointType];
                        updateWall(conn.wallId, {
                            [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
                        });
                    }
                });

                wallDrawing.draggingConnections.mid.forEach(conn => {
                    const w = walls.find(wall => wall.id === conn.wallId);
                    if (w) {
                        const currentPoint = w[conn.pointType];
                        updateWall(conn.wallId, {
                            [conn.pointType]: { x: currentPoint.x + effectiveDx, y: currentPoint.y + effectiveDy }
                        });
                    }
                });

                // 방 동기화 (roomId 기반)
                const affectedRoomIds = new Set<string>();

                // 움직인 벽들의 roomId 수집
                if (targetWall.roomId) affectedRoomIds.add(targetWall.roomId);
                [...wallDrawing.draggingConnections.start, ...wallDrawing.draggingConnections.end, ...wallDrawing.draggingConnections.mid].forEach(conn => {
                    const w = walls.find(wall => wall.id === conn.wallId);
                    if (w?.roomId) affectedRoomIds.add(w.roomId);
                });

                if (affectedRoomIds.size > 0) {
                    useEditorStore.setState(state => ({
                        rooms: state.rooms.map(room => {
                            if (!affectedRoomIds.has(room.id)) return room;

                            // 해당 방의 모든 벽 찾기
                            const roomWalls = walls.filter(w => w.roomId === room.id);

                            // 벽들의 끝점으로 방의 점 재구성
                            const newPoints: Point2D[] = [];
                            const visited = new Set<string>();

                            if (roomWalls.length > 0) {
                                let currentWall = roomWalls[0];
                                let currentPoint = currentWall.start;
                                newPoints.push({ ...currentPoint });
                                visited.add(currentWall.id);

                                while (visited.size < roomWalls.length) {
                                    // 현재 점에 연결된 다음 벽 찾기
                                    const nextWall = roomWalls.find(w => {
                                        if (visited.has(w.id)) return false;
                                        const EPSILON = 5;
                                        return (Math.abs(w.start.x - currentPoint.x) < EPSILON && Math.abs(w.start.y - currentPoint.y) < EPSILON) ||
                                            (Math.abs(w.end.x - currentPoint.x) < EPSILON && Math.abs(w.end.y - currentPoint.y) < EPSILON);
                                    });

                                    if (!nextWall) break;

                                    visited.add(nextWall.id);

                                    // 다음 점 결정
                                    const EPSILON = 5;
                                    if (Math.abs(nextWall.start.x - currentPoint.x) < EPSILON && Math.abs(nextWall.start.y - currentPoint.y) < EPSILON) {
                                        currentPoint = nextWall.end;
                                    } else {
                                        currentPoint = nextWall.start;
                                    }

                                    newPoints.push({ ...currentPoint });
                                }

                                // 마지막 점 제거 (시작점과 같음)
                                if (newPoints.length > 1) {
                                    newPoints.pop();
                                }
                            }

                            return newPoints.length >= 3 ? { ...room, points: newPoints } : room;
                        })
                    }));
                }
            }

            wallDrawing.setLastMousePos({ x, y });
            return;
        }

        // 벽 그리기 모드 미리보기
        if (editMode === 'wall') {
            const SNAP_THRESHOLD = 15;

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

            if (wallDrawing.tempWallPoint) {
                if (e.shiftKey) {
                    const snapped = wallDrawing.snapToAngle(x, y, wallDrawing.tempWallPoint);
                    x = snapped.x;
                    y = snapped.y;
                } else {
                    if (Math.abs(x - wallDrawing.tempWallPoint.x) < SNAP_THRESHOLD) x = wallDrawing.tempWallPoint.x;
                    if (Math.abs(y - wallDrawing.tempWallPoint.y) < SNAP_THRESHOLD) y = wallDrawing.tempWallPoint.y;
                }
            }

            wallDrawing.setTempWallEnd({ x, y });
        } else {
            wallDrawing.setTempWallEnd(null);
        }

        // 문/창문 그리기 모드 미리보기
        if (editMode === 'door' || editMode === 'window') {
            openingManagement.updateOpeningPreview(x, y, editMode);
        } else {
            openingManagement.setTempOpening(null);
        }

        // 가구 이동
        if (furnitureManagement.isDraggingFurniture && selectedId) {
            furnitureManagement.moveFurniture(selectedId, { x, y });
            return;
        }

        // 방 크기 조절
        if (roomDrawing.isResizingRoom && roomDrawing.resizingRoomId && roomDrawing.resizingPointIndex !== null) {
            const room = rooms.find(r => r.id === roomDrawing.resizingRoomId);
            if (room) {
                const newPoints = [...room.points];
                newPoints[roomDrawing.resizingPointIndex] = { x, y };

                useEditorStore.setState(state => ({
                    rooms: state.rooms.map(r =>
                        r.id === roomDrawing.resizingRoomId ? { ...r, points: newPoints } : r
                    )
                }));
            }
            return;
        }

        // 방 그리기 - 드래그 중
        if (editMode === 'room') {
            if (roomDrawing.isPolygonMode) {
                const snappedPoint = roomDrawing.snapPolygonPoint(x, y);
                wallDrawing.setTempWallPoint(snappedPoint);
            } else if (roomDrawing.isDraggingRoom && roomDrawing.roomStartPoint) {
                roomDrawing.setRoomEndPoint({ x, y });
            }
        }

        // 커서 업데이트
        if (!roomDrawing.isDraggingRoom && !furnitureManagement.isDraggingFurniture && !canvasState.isPanning && !canvasState.isSpacePressed) {
            let cursorStyle = 'default';

            // 꼭짓점 감지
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

            // 가구 감지
            if (!isOnVertex && editMode !== 'door' && editMode !== 'window') {
                const hoveredFurniture = furnitureManagement.findClickedFurniture(x, y);
                if (hoveredFurniture) cursorStyle = 'move';
            }

            if (canvas) {
                canvas.style.cursor = cursorStyle;
            }
        }

        // 닫힌 공간 하이라이트 (select 모드일 때만)
        if (editMode === 'select' && closedSpaceDetection.detectedSpaces.length > 0) {
            const spaceIndex = closedSpaceDetection.findSpaceAtPoint(x, y);
            closedSpaceDetection.setHighlightedSpaceIndex(spaceIndex);
        } else {
            closedSpaceDetection.setHighlightedSpaceIndex(null);
        }
    };

    /**
     * 마우스 업 핸들러
     */
    const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
        canvasState.setIsPanning(false);
        canvasState.setPanStart(null);

        // 벽 이동 종료
        if (wallDrawing.isMovingWall) {
            const SNAP_THRESHOLD = 15;
            const wallsToMerge = [
                wallDrawing.movingWallId,
                ...wallDrawing.draggingConnections.start.map(c => c.wallId),
                ...wallDrawing.draggingConnections.end.map(c => c.wallId),
                ...wallDrawing.draggingConnections.mid.map(c => c.wallId)
            ];
            const uniqueWalls = Array.from(new Set(wallsToMerge)).filter(id => id !== null) as string[];

            uniqueWalls.forEach(id => {
                const wall = walls.find(w => w.id === id);
                if (!wall) return;

                const otherPoints: Point2D[] = [];
                walls.forEach(w => {
                    if (!uniqueWalls.includes(w.id)) {
                        otherPoints.push(w.start);
                        otherPoints.push(w.end);
                    }
                });

                let newStart: Point2D | null = null;
                let newEnd: Point2D | null = null;

                for (const p of otherPoints) {
                    if (Math.abs(wall.start.x - p.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - p.y) < SNAP_THRESHOLD) {
                        newStart = p;
                        break;
                    }
                }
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

                    // 🆕 방 동기화 (Reconciliation)
                    const { roomsVal, updateRoom } = { roomsVal: useEditorStore.getState().rooms, updateRoom: (id: string, r: Room) => useEditorStore.setState(state => ({ rooms: state.rooms.map(room => room.id === id ? r : room) })) };
                    const currentWalls = useEditorStore.getState().walls;
                    const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, roomsVal);

                    if (roomsToDelete.length > 0) roomsToDelete.forEach(id => deleteRoom(id));
                    if (roomsToCreate.length > 0) roomsToCreate.forEach(r => addRoom(r));
                    if (roomsToUpdate.length > 0) {
                        useEditorStore.setState(state => ({
                            rooms: state.rooms.map(r => {
                                const updated = roomsToUpdate.find(u => u.id === r.id);
                                return updated ? updated : r;
                            })
                        }));
                    }
                    if (wallUpdates.length > 0) wallUpdates.forEach(u => updateWall(u.wallId, { roomId: u.roomId }));
                }
            });

            wallDrawing.setIsMovingWall(false);
            wallDrawing.setMovingWallId(null);
            wallDrawing.setLastMousePos(null);
            wallDrawing.setDraggingConnections({ start: [], end: [], mid: [] });
            saveHistory();
        }

        // 벽 길이 조절 종료
        if (wallDrawing.isResizingWall) {
            const SNAP_THRESHOLD = 15;
            const uniqueWalls = Array.from(new Set(wallDrawing.connectedWalls.map(c => c.wallId)));

            uniqueWalls.forEach(id => {
                const wall = useEditorStore.getState().walls.find(w => w.id === id);
                if (!wall) return;

                const currentWalls = useEditorStore.getState().walls;
                const otherWalls = currentWalls.filter(w => !uniqueWalls.includes(w.id));

                let newStart: Point2D | null = null;
                let newEnd: Point2D | null = null;

                for (const other of otherWalls) {
                    if (Math.abs(wall.start.x - other.start.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - other.start.y) < SNAP_THRESHOLD) { newStart = other.start; break; }
                    if (Math.abs(wall.start.x - other.end.x) < SNAP_THRESHOLD && Math.abs(wall.start.y - other.end.y) < SNAP_THRESHOLD) { newStart = other.end; break; }
                }
                for (const other of otherWalls) {
                    if (Math.abs(wall.end.x - other.start.x) < SNAP_THRESHOLD && Math.abs(wall.end.y - other.start.y) < SNAP_THRESHOLD) { newEnd = other.start; break; }
                    if (Math.abs(wall.end.x - other.end.x) < SNAP_THRESHOLD && Math.abs(wall.end.y - other.end.y) < SNAP_THRESHOLD) { newEnd = other.end; break; }
                }

                const trySplitAndSnap = (point: Point2D): Point2D | null => {
                    for (const other of otherWalls) {
                        const A = point.x - other.start.x;
                        const B = point.y - other.start.y;
                        const C = other.end.x - other.start.x;
                        const D = other.end.y - other.start.y;
                        const dot = A * C + B * D;
                        const len_sq = C * C + D * D;
                        let param = -1;
                        if (len_sq !== 0) param = dot / len_sq;

                        const MARGIN = 0.05;
                        if (param > MARGIN && param < 1 - MARGIN) {
                            const xx = other.start.x + param * C;
                            const yy = other.start.y + param * D;
                            const dist = Math.sqrt(Math.pow(point.x - xx, 2) + Math.pow(point.y - yy, 2));

                            if (dist < SNAP_THRESHOLD) {
                                const splitPoint = { x: xx, y: yy };

                                deleteWall(other.id);

                                const wall1: Wall = { ...other, id: `wall-${Date.now()}-1`, end: splitPoint };
                                const wall2: Wall = { ...other, id: `wall-${Date.now()}-2`, start: splitPoint };

                                addWall(wall1);
                                addWall(wall2);

                                if (other.roomId) {
                                    const room = rooms.find(r => r.id === other.roomId);
                                    if (room) {
                                        const pts = room.points;
                                        let insertIdx = -1;
                                        for (let i = 0; i < pts.length; i++) {
                                            const p1 = pts[i];
                                            const p2 = pts[(i + 1) % pts.length];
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

                if (newStart || newEnd) {
                    const updatedStart = newStart || wall.start;
                    const updatedEnd = newEnd || wall.end;

                    if (updatedStart.x !== wall.start.x || updatedStart.y !== wall.start.y ||
                        updatedEnd.x !== wall.end.x || updatedEnd.y !== wall.end.y) {

                        updateWall(id, { start: updatedStart, end: updatedEnd });

                        // 🆕 방 동기화 (Reconciliation)
                        const currentWalls = useEditorStore.getState().walls;
                        const currentRooms = useEditorStore.getState().rooms;

                        const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, currentRooms);

                        if (roomsToDelete.length > 0) roomsToDelete.forEach(id => deleteRoom(id));
                        if (roomsToCreate.length > 0) roomsToCreate.forEach(r => addRoom(r));
                        if (roomsToUpdate.length > 0) {
                            useEditorStore.setState(state => ({
                                rooms: state.rooms.map(r => {
                                    const updated = roomsToUpdate.find(u => u.id === r.id);
                                    return updated ? updated : r;
                                })
                            }));
                        }
                        if (wallUpdates.length > 0) wallUpdates.forEach(u => updateWall(u.wallId, { roomId: u.roomId }));
                    }
                }
            });

            wallDrawing.setIsResizingWall(false);
            wallDrawing.setConnectedWalls([]);
            saveHistory();
        }

        // 방 크기 조절 종료
        if (roomDrawing.isResizingRoom) {
            roomDrawing.setIsResizingRoom(false);
            roomDrawing.setResizingRoomId(null);
            roomDrawing.setResizingPointIndex(null);

            if (roomDrawing.resizingRoomId) {
                const room = rooms.find(r => r.id === roomDrawing.resizingRoomId);
                if (room) {
                    const roomWalls = walls.filter(w => w.roomId === roomDrawing.resizingRoomId);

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
            saveHistory();
        }

        // 가구 드래그 종료
        furnitureManagement.stopDraggingFurniture();

        // 방 그리기 종료
        if (editMode === 'room' && roomDrawing.isDraggingRoom && roomDrawing.roomStartPoint && roomDrawing.roomEndPoint) {
            const newRoom = roomDrawing.createRectangleRoom(roomDrawing.roomStartPoint, roomDrawing.roomEndPoint);
            if (newRoom) {
                const points = newRoom.points;
                const newWalls: Wall[] = points.map((point, index) => {
                    const nextPoint = points[(index + 1) % points.length];
                    return {
                        id: `wall-${Date.now()}-${index}`,
                        start: point,
                        end: nextPoint,
                        thickness: 15,
                        roomId: newRoom.id,
                    };
                });

                const mergedWalls = mergeWalls(walls, newWalls);
                const wallsToAdd = mergedWalls.slice(walls.length);
                wallsToAdd.forEach(wall => addWall(wall));

                // 🆕 방 동기화 (Reconciliation)
                const currentWalls = useEditorStore.getState().walls;
                const currentRooms = useEditorStore.getState().rooms;

                const { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates } = reconcileRooms(currentWalls, currentRooms);

                if (roomsToDelete.length > 0) roomsToDelete.forEach(id => deleteRoom(id));
                if (roomsToCreate.length > 0) roomsToCreate.forEach(r => addRoom(r));
                if (roomsToUpdate.length > 0) {
                    useEditorStore.setState(state => ({
                        rooms: state.rooms.map(r => {
                            const updated = roomsToUpdate.find(u => u.id === r.id);
                            return updated ? updated : r;
                        })
                    }));
                }
                if (wallUpdates.length > 0) wallUpdates.forEach(u => updateWall(u.wallId, { roomId: u.roomId }));

                saveHistory(); // 방과 벽 생성 후 히스토리 저장
            }

            roomDrawing.setIsDraggingRoom(false);
            roomDrawing.setRoomStartPoint(null);
            roomDrawing.setRoomEndPoint(null);
        }
    };

    // 가구 회전 핸들러 (외부 노출용)
    const handleRotateFurniture = () => {
        if (selectedId) {
            furnitureManagement.rotateFurniture(selectedId);
        }
    };

    // 더블클릭 핸들러 (닫힌 공간에서 방 생성)
    const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (editMode !== 'select') return;
        if (!closedSpaceDetection.detectedSpaces.length) return;

        const canvas = canvasState.canvasRef.current;
        if (!canvas) return;

        const rect = canvas.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const { x, y } = toWorld(screenX, screenY, canvasState.scale, canvasState.offset);

        const spaceIndex = closedSpaceDetection.findSpaceAtPoint(x, y);
        if (spaceIndex !== null) {
            closedSpaceDetection.createRoomFromSpace(spaceIndex);
        }
    };

    return {
        canvasRef: canvasState.canvasRef,

        // State
        tempWallPoint: wallDrawing.tempWallPoint,
        setTempWallPoint: wallDrawing.setTempWallPoint,
        tempWallEnd: wallDrawing.tempWallEnd,
        setTempWallEnd: wallDrawing.setTempWallEnd,
        tempOpening: openingManagement.tempOpening,
        setTempOpening: openingManagement.setTempOpening,
        isDraggingRoom: roomDrawing.isDraggingRoom,
        setIsDraggingRoom: roomDrawing.setIsDraggingRoom,
        roomStartPoint: roomDrawing.roomStartPoint,
        setRoomStartPoint: roomDrawing.setRoomStartPoint,
        roomEndPoint: roomDrawing.roomEndPoint,
        setRoomEndPoint: roomDrawing.setRoomEndPoint,
        isPolygonMode: roomDrawing.isPolygonMode,
        setIsPolygonMode: roomDrawing.setIsPolygonMode,
        polygonPoints: roomDrawing.polygonPoints,
        setPolygonPoints: roomDrawing.setPolygonPoints,
        isDraggingFurniture: furnitureManagement.isDraggingFurniture,
        setIsDraggingFurniture: furnitureManagement.setIsDraggingFurniture,
        scale: canvasState.scale,
        setScale: canvasState.setScale,
        offset: canvasState.offset,
        setOffset: canvasState.setOffset,
        isPanning: canvasState.isPanning,
        setIsPanning: canvasState.setIsPanning,
        isSpacePressed: canvasState.isSpacePressed,
        isResizingRoom: roomDrawing.isResizingRoom,
        resizingRoomId: roomDrawing.resizingRoomId,
        resizingPointIndex: roomDrawing.resizingPointIndex,
        getViewCenter: canvasState.getViewCenter,

        // Store
        walls,
        rooms,
        furniture,
        editMode,
        selectedId,
        setEditMode,
        setSelectedId,

        // Handlers
        handleDrop,
        handleDragOver,
        handleMouseDown,
        handleMouseMove,
        handleMouseUp,
        handleDoubleClick,
        handleRotateFurniture,

        // Closed Space Detection
        detectedSpaces: closedSpaceDetection.detectedSpaces,
        highlightedSpaceIndex: closedSpaceDetection.highlightedSpaceIndex,

        // Store Actions
        addWall,
        addRoom,
        addFurniture,
        updateWall,
        updateFurniture,
        deleteFurniture,
        deleteWall,
        deleteRoom,
    };
};
