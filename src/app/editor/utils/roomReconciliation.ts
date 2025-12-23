import { Wall, Room, Point2D } from '@/store/editorStore';
import { detectClosedSpaces, isSamePolygon } from './closedSpaceDetection';

export interface ReconciliationResult {
    roomsToDelete: string[];
    roomsToCreate: Room[];
    roomsToUpdate: Room[];
    wallUpdates: { wallId: string; roomId: string }[];
}

/**
 * Centroid of a polygon
 */
function getCentroid(points: Point2D[]): Point2D {
    let x = 0, y = 0;
    for (const p of points) {
        x += p.x;
        y += p.y;
    }
    return { x: x / points.length, y: y / points.length };
}

/**
 * Check if a point is inside a polygon
 */
function isPointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x, yi = polygon[i].y;
        const xj = polygon[j].x, yj = polygon[j].y;

        const intersect = ((yi > point.y) !== (yj > point.y))
            && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}

/**
 * Reconcile rooms based on walls
 * 1. Detect all closed spaces from walls
 * 2. Match spaces to existing rooms (to preserve IDs/Names)
 * 3. Determine which rooms to create, update, or delete
 */
export function reconcileRooms(
    walls: Wall[],
    currentRooms: Room[]
): ReconciliationResult {
    const spaces = detectClosedSpaces(walls);

    // Track which old rooms have been matched to a new space
    const matchedOldRoomIds = new Set<string>();

    // Result containers
    const roomsToDelete: string[] = [];
    const roomsToCreate: Room[] = [];
    const roomsToUpdate: Room[] = [];
    const wallUpdates: { wallId: string; roomId: string }[] = [];

    // Map each new space to an existing room or create a new one
    spaces.forEach((space, index) => {
        const spaceCentroid = getCentroid(space);

        // Find candidate existing rooms
        // Criteria: 
        // 1. Is the centroid of the new space inside the old room?
        // 2. Is the polygon roughly the same?
        let bestMatch: Room | null = null;
        let matchReason: 'centroid' | 'same' | null = null;

        // First pass: Exact polygon match (highest priority)
        const exactMatch = currentRooms.find(r => !matchedOldRoomIds.has(r.id) && isSamePolygon(space, r.points));
        if (exactMatch) {
            bestMatch = exactMatch;
            matchReason = 'same';
        } else {
            // Second pass: Centroid containment
            const candidates = currentRooms.filter(r => !matchedOldRoomIds.has(r.id));
            // Sort by distance to centroid to find the "closest" match if multiple
            // But actually verification of "inside" is better.
            const containingRoom = candidates.find(r => isPointInPolygon(spaceCentroid, r.points));

            if (containingRoom) {
                bestMatch = containingRoom;
                matchReason = 'centroid';
            }
        }

        if (bestMatch) {
            // Update existing room
            matchedOldRoomIds.add(bestMatch.id);
            const updatedRoom = { ...bestMatch, points: space };
            roomsToUpdate.push(updatedRoom);

            // Assign walls to this room
            assignWallsToRoom(walls, space, bestMatch.id, wallUpdates);
        } else {
            // Create new room
            // Try to name it intelligently if it was a split? 
            // For now, simpler logic: just New Room

            // If we have a single old room that overlaps multiple new spaces (split),
            // The first space processed might claim the old room.
            // The subsequent spaces will be new rooms.
            // We can try to reuse the name "Room 1" -> "Room 1-2" etc?

            const newRoom: Room = {
                id: `room-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 5)}`,
                name: `방 ${currentRooms.length + roomsToCreate.length + 1}`,
                points: space,
                color: 'rgba(96, 165, 250, 0.2)',
            };
            roomsToCreate.push(newRoom);
            assignWallsToRoom(walls, space, newRoom.id, wallUpdates);
        }
    });

    // Identify deleted rooms
    currentRooms.forEach(room => {
        if (!matchedOldRoomIds.has(room.id)) {
            roomsToDelete.push(room.id);
        }
    });

    return { roomsToDelete, roomsToCreate, roomsToUpdate, wallUpdates };
}

function assignWallsToRoom(
    allWalls: Wall[],
    polygon: Point2D[],
    roomId: string,
    wallUpdates: { wallId: string; roomId: string }[]
) {
    const EPSILON = 2;
    allWalls.forEach(wall => {
        // Check if wall is part of the polygon
        const startInSpace = polygon.some(p =>
            Math.abs(p.x - wall.start.x) < EPSILON && Math.abs(p.y - wall.start.y) < EPSILON
        );
        const endInSpace = polygon.some(p =>
            Math.abs(p.x - wall.end.x) < EPSILON && Math.abs(p.y - wall.end.y) < EPSILON
        );

        if (startInSpace && endInSpace) {
            // Check if we need to update
            if (wall.roomId !== roomId) {
                // Optimization: Avoid duplicates in wallUpdates if called multiple times?
                // But strictly speaking, a wall usually belongs to only one room in this simple model?
                // Or shared walls? Shared walls might need careful handling.
                // Currently the data model has `roomId` (singular) on Wall.
                // This implies a wall belongs to ONE room.
                // Overwriting it is fine for the "last one wins", but usually shared walls should probably not belong to just one room effectively if we use ID for coloring.
                // However, for closed space logic, usually walls are boundaries.

                // If a wall is shared between Room A and Room B, 
                // this function will be called for Room A (sets wall.roomId = A),
                // then for Room B (sets wall.roomId = B).
                // The last one wins. This might be acceptable visually or we might need `roomIds: string[]`.
                // Given the current `Wall` interface likely has `roomId?: string`, we accept this limitation.

                wallUpdates.push({ wallId: wall.id, roomId });
            }
        }
    });
}
