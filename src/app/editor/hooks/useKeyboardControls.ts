import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { isPointInPolygon } from '../utils/geometry';

/**
 * 키보드 단축키 처리 훅
 * - Undo/Redo (Ctrl+Z, Ctrl+Shift+Z)
 * - 가구 회전 (R)
 * - 삭제 (Delete, Backspace)
 * - Escape (취소)
 */
export const useKeyboardControls = (
    selectedId: string | null,
    setSelectedId: (id: string | null) => void,
    onDelete?: (id: string) => void,
    onEscape?: () => void,
    onRotate?: (id: string) => void
) => {
    const {
        walls,
        rooms,
        furniture,
        updateFurniture,
        deleteFurniture,
        deleteWall,
        deleteRoom,
        updateWall,
        undo,
        redo,
        saveHistory,
    } = useEditorStore();

    const onDeleteRef = useRef(onDelete);
    const onEscapeRef = useRef(onEscape);
    const onRotateRef = useRef(onRotate);

    useEffect(() => {
        onDeleteRef.current = onDelete;
        onEscapeRef.current = onEscape;
        onRotateRef.current = onRotate;
    }, [onDelete, onEscape, onRotate]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Undo (Ctrl+Z)
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                undo();
                return;
            }

            // Redo (Ctrl+Shift+Z 또는 Ctrl+Y)
            if (
                ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z') ||
                ((e.ctrlKey || e.metaKey) && e.key === 'y')
            ) {
                e.preventDefault();
                redo();
                return;
            }

            // Escape
            if (e.key === 'Escape') {
                if (onEscapeRef.current) {
                    onEscapeRef.current();
                }
                setSelectedId(null);
                return;
            }

            // 가구 회전 (R 키)
            if ((e.key === 'r' || e.key === 'R') && selectedId) {
                const item = furniture.find(f => f.id === selectedId);
                if (item) {
                    if (onRotateRef.current) {
                        onRotateRef.current(selectedId);
                    } else {
                        updateFurniture(selectedId, { rotation: (item.rotation + 90) % 360 });
                        saveHistory();
                    }
                }
                return;
            }

            // 삭제 (Delete/Backspace)
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
                // 입력 필드에 포커스가 있으면 삭제 동작 무시
                const activeElement = document.activeElement;
                if (
                    activeElement &&
                    (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')
                ) {
                    return;
                }

                // 가구 삭제
                const furnitureItem = furniture.find(f => f.id === selectedId);
                if (furnitureItem) {
                    deleteFurniture(selectedId);
                    if (onDeleteRef.current) onDeleteRef.current(selectedId);
                    setSelectedId(null);
                    saveHistory();
                    return;
                }

                // 문/창문 삭제
                if (selectedId.startsWith('opening-')) {
                    walls.forEach(wall => {
                        if (wall.openings && wall.openings.some(o => o.id === selectedId)) {
                            const newOpenings = wall.openings.filter(o => o.id !== selectedId);
                            updateWall(wall.id, { openings: newOpenings });
                        }
                    });
                    setSelectedId(null);
                    saveHistory();
                    return;
                }

                // 방 삭제
                const selectedRoom = rooms.find(r => r.id === selectedId);
                if (selectedRoom) {
                    // 방에 속한 모든 벽 삭제
                    const roomWalls = walls.filter(w => w.roomId === selectedRoom.id);
                    roomWalls.forEach(w => deleteWall(w.id));

                    // 방 안에 있는 가구들 삭제
                    const furnitureInRoom = furniture.filter(item =>
                        isPointInPolygon(item.position, selectedRoom.points)
                    );

                    furnitureInRoom.forEach(item => {
                        deleteFurniture(item.id);
                        if (onDeleteRef.current) {
                            onDeleteRef.current(item.id);
                        }
                    });

                    deleteRoom(selectedRoom.id);
                    if (onDeleteRef.current) onDeleteRef.current(selectedId);
                    setSelectedId(null);
                    saveHistory();
                    return;
                }

                // 벽 삭제
                const wallItem = walls.find(w => w.id === selectedId);
                if (wallItem) {
                    // 1. 벽 삭제로 인해 합쳐질 수 있는 벽 찾기
                    // 삭제할 벽의 양 끝점에 연결된 벽들 중, 일직선상에 있는 벽 2개를 찾아서 합침
                    const EPSILON = 1;

                    // 삭제할 벽의 시작점과 끝점
                    const { start: deletedStart, end: deletedEnd } = wallItem;

                    // 시작점에 연결된 벽 찾기 (삭제할 벽 제외)
                    const wallsAtStart = walls.filter(w =>
                        w.id !== selectedId &&
                        (
                            (Math.abs(w.start.x - deletedStart.x) < EPSILON && Math.abs(w.start.y - deletedStart.y) < EPSILON) ||
                            (Math.abs(w.end.x - deletedStart.x) < EPSILON && Math.abs(w.end.y - deletedStart.y) < EPSILON)
                        )
                    );

                    // 끝점에 연결된 벽 찾기 (삭제할 벽 제외)
                    const wallsAtEnd = walls.filter(w =>
                        w.id !== selectedId &&
                        (
                            (Math.abs(w.start.x - deletedEnd.x) < EPSILON && Math.abs(w.start.y - deletedEnd.y) < EPSILON) ||
                            (Math.abs(w.end.x - deletedEnd.x) < EPSILON && Math.abs(w.end.y - deletedEnd.y) < EPSILON)
                        )
                    );

                    // 일직선상에 있는 벽 2개를 찾아서 합치기
                    // (삭제할 벽이 T자 연결이 아닌 경우에만)
                    if (wallsAtStart.length === 1 && wallsAtEnd.length === 1) {
                        const wall1 = wallsAtStart[0];
                        const wall2 = wallsAtEnd[0];

                        // 세 벽이 일직선상에 있는지 확인 (각도 체크)
                        const vec1 = {
                            x: deletedEnd.x - deletedStart.x,
                            y: deletedEnd.y - deletedStart.y
                        };

                        // wall1의 방향 벡터 (deletedStart 쪽 끝점 기준)
                        const wall1Point = Math.abs(wall1.start.x - deletedStart.x) < EPSILON && Math.abs(wall1.start.y - deletedStart.y) < EPSILON
                            ? wall1.end
                            : wall1.start;
                        const vec2 = {
                            x: wall1Point.x - deletedStart.x,
                            y: wall1Point.y - deletedStart.y
                        };

                        // wall2의 방향 벡터 (deletedEnd 쪽 끝점 기준)
                        const wall2Point = Math.abs(wall2.start.x - deletedEnd.x) < EPSILON && Math.abs(wall2.start.y - deletedEnd.y) < EPSILON
                            ? wall2.end
                            : wall2.start;
                        const vec3 = {
                            x: wall2Point.x - deletedEnd.x,
                            y: wall2Point.y - deletedEnd.y
                        };

                        // 벡터 정규화 및 각도 체크 (외적 이용)
                        const cross1 = vec1.x * vec2.y - vec1.y * vec2.x;
                        const cross2 = vec1.x * vec3.y - vec1.y * vec3.x;

                        // 일직선상에 있으면 외적이 0에 가까움
                        const ANGLE_THRESHOLD = 0.1;
                        if (Math.abs(cross1) < ANGLE_THRESHOLD && Math.abs(cross2) < ANGLE_THRESHOLD) {
                            // 같은 방에 속한 벽인지 확인
                            if (wall1.roomId === wallItem.roomId && wall2.roomId === wallItem.roomId) {
                                // 세 벽을 하나로 합치기
                                const { addWall } = useEditorStore.getState();

                                const mergedWall = {
                                    id: `wall-${Date.now()}`,
                                    start: wall1Point,
                                    end: wall2Point,
                                    thickness: wallItem.thickness || 15,
                                    roomId: wallItem.roomId,
                                    openings: [
                                        ...(wall1.openings || []),
                                        ...(wall2.openings || [])
                                    ]
                                };

                                // 기존 벽 2개 삭제
                                deleteWall(wall1.id);
                                deleteWall(wall2.id);

                                // 합쳐진 벽 추가
                                addWall(mergedWall);

                                console.log('✅ 분할된 벽 합치기 완료');
                            }
                        }
                    }

                    // B. 시작점에서 2개의 벽이 일직선상에 있으면 합치기 (방을 가로지르는 벽 삭제 시)
                    if (wallsAtStart.length === 2) {
                        const [w1, w2] = wallsAtStart;

                        const w1OtherEnd = Math.abs(w1.start.x - deletedStart.x) < EPSILON && Math.abs(w1.start.y - deletedStart.y) < EPSILON
                            ? w1.end : w1.start;
                        const w2OtherEnd = Math.abs(w2.start.x - deletedStart.x) < EPSILON && Math.abs(w2.start.y - deletedStart.y) < EPSILON
                            ? w2.end : w2.start;

                        const vec1 = { x: w1OtherEnd.x - deletedStart.x, y: w1OtherEnd.y - deletedStart.y };
                        const vec2 = { x: w2OtherEnd.x - deletedStart.x, y: w2OtherEnd.y - deletedStart.y };
                        const cross = vec1.x * vec2.y - vec1.y * vec2.x;

                        if (Math.abs(cross) < 0.1 && w1.roomId === w2.roomId) {
                            const { addWall } = useEditorStore.getState();
                            const mergedWall = {
                                id: `wall-${Date.now()}-start`,
                                start: w1OtherEnd,
                                end: w2OtherEnd,
                                thickness: w1.thickness || 15,
                                roomId: w1.roomId,
                                openings: [...(w1.openings || []), ...(w2.openings || [])]
                            };
                            deleteWall(w1.id);
                            deleteWall(w2.id);
                            addWall(mergedWall);
                            console.log('✅ 시작점 벽 병합');
                        }
                    }

                    // C. 끝점에서 2개의 벽이 일직선상에 있으면 합치기
                    if (wallsAtEnd.length === 2) {
                        const [w1, w2] = wallsAtEnd;

                        const w1OtherEnd = Math.abs(w1.start.x - deletedEnd.x) < EPSILON && Math.abs(w1.start.y - deletedEnd.y) < EPSILON
                            ? w1.end : w1.start;
                        const w2OtherEnd = Math.abs(w2.start.x - deletedEnd.x) < EPSILON && Math.abs(w2.start.y - deletedEnd.y) < EPSILON
                            ? w2.end : w2.start;

                        const vec1 = { x: w1OtherEnd.x - deletedEnd.x, y: w1OtherEnd.y - deletedEnd.y };
                        const vec2 = { x: w2OtherEnd.x - deletedEnd.x, y: w2OtherEnd.y - deletedEnd.y };
                        const cross = vec1.x * vec2.y - vec1.y * vec2.x;

                        if (Math.abs(cross) < 0.1 && w1.roomId === w2.roomId) {
                            const { addWall } = useEditorStore.getState();
                            const mergedWall = {
                                id: `wall-${Date.now()}-end`,
                                start: w1OtherEnd,
                                end: w2OtherEnd,
                                thickness: w1.thickness || 15,
                                roomId: w1.roomId,
                                openings: [...(w1.openings || []), ...(w2.openings || [])]
                            };
                            deleteWall(w1.id);
                            deleteWall(w2.id);
                            addWall(mergedWall);
                            console.log('✅ 끝점 벽 병합');
                        }
                    }

                    // 방의 점 업데이트 (삭제된 벽의 양 끝점 제거)
                    if (wallItem.roomId) {
                        const room = rooms.find(r => r.id === wallItem.roomId);
                        if (room) {
                            const newPoints = room.points.filter(p =>
                                !(Math.abs(p.x - deletedStart.x) < EPSILON && Math.abs(p.y - deletedStart.y) < EPSILON) &&
                                !(Math.abs(p.x - deletedEnd.x) < EPSILON && Math.abs(p.y - deletedEnd.y) < EPSILON)
                            );
                            if (newPoints.length !== room.points.length) {
                                useEditorStore.setState(state => ({
                                    rooms: state.rooms.map(r =>
                                        r.id === wallItem.roomId ? { ...r, points: newPoints } : r
                                    )
                                }));
                            }
                        }
                    }

                    // 2. 방 체크 및 삭제
                    if (wallItem.roomId) {
                        const { roomId } = wallItem;
                        const otherWallsInRoom = walls.filter(
                            w => w.roomId === roomId && w.id !== wallItem.id
                        );

                        // 마지막 벽이라면 방도 함께 삭제
                        if (otherWallsInRoom.length === 0) {
                            deleteRoom(roomId);
                        }
                    }

                    // 3. 벽 삭제
                    deleteWall(selectedId);
                    setSelectedId(null);
                    saveHistory();
                    return;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        selectedId,
        furniture,
        walls,
        rooms,
        updateFurniture,
        deleteFurniture,
        deleteWall,
        deleteRoom,
        updateWall,
        undo,
        redo,
        saveHistory,
        setSelectedId,
    ]);
};
