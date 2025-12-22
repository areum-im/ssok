import { Wall, Point2D } from '@/store/editorStore';

/**
 * 닫힌 공간(Closed Space) 감지 유틸리티
 * 벽들이 형성하는 닫힌 공간을 자동으로 찾아냅니다.
 */

interface WallGraph {
    [key: string]: { point: Point2D; walls: { wallId: string; otherPoint: Point2D }[] };
}

/**
 * 두 점이 같은지 확인
 */
function isSamePoint(p1: Point2D, p2: Point2D, epsilon = 1): boolean {
    return Math.abs(p1.x - p2.x) < epsilon && Math.abs(p1.y - p2.y) < epsilon;
}

/**
 * 점을 문자열 키로 변환
 */
function pointToKey(p: Point2D): string {
    return `${Math.round(p.x)},${Math.round(p.y)}`;
}

/**
 * 벽들로부터 그래프 구조 생성
 */
function buildWallGraph(walls: Wall[]): WallGraph {
    const graph: WallGraph = {};

    walls.forEach(wall => {
        const startKey = pointToKey(wall.start);
        const endKey = pointToKey(wall.end);

        // 시작점 추가
        if (!graph[startKey]) {
            graph[startKey] = { point: wall.start, walls: [] };
        }
        graph[startKey].walls.push({ wallId: wall.id, otherPoint: wall.end });

        // 끝점 추가
        if (!graph[endKey]) {
            graph[endKey] = { point: wall.end, walls: [] };
        }
        graph[endKey].walls.push({ wallId: wall.id, otherPoint: wall.start });
    });

    return graph;
}

/**
 * 다각형의 면적 계산 (Shoelace formula)
 * 양수면 반시계방향, 음수면 시계방향
 */
function calculatePolygonArea(points: Point2D[]): number {
    let area = 0;
    for (let i = 0; i < points.length; i++) {
        const j = (i + 1) % points.length;
        area += points[i].x * points[j].y;
        area -= points[j].x * points[i].y;
    }
    return area / 2;
}

/**
 * 다각형 점들을 시계방향으로 정렬
 */
function sortPointsClockwise(points: Point2D[]): Point2D[] {
    const area = calculatePolygonArea(points);
    // 면적이 양수면 반시계방향이므로 뒤집기
    return area > 0 ? [...points].reverse() : points;
}

/**
 * DFS를 사용하여 닫힌 사이클 찾기
 */
function findCycles(
    graph: WallGraph,
    startKey: string,
    currentKey: string,
    visited: Set<string>,
    path: Point2D[],
    cycles: Point2D[][],
    maxDepth = 8  // 🆕 최대 깊이를 8로 제한 (최소 사이클만)
): void {
    if (path.length > maxDepth) return; // 무한 루프 방지

    const node = graph[currentKey];
    if (!node) return;

    // 시작점으로 돌아왔고, 경로가 3개 이상의 점을 가지면 사이클 발견
    if (currentKey === startKey && path.length >= 3) {
        // 중복 사이클 체크 (같은 점들로 구성된 사이클)
        const sortedPath = sortPointsClockwise([...path]);
        const isDuplicate = cycles.some(cycle => {
            if (cycle.length !== sortedPath.length) return false;
            // 같은 점들로 구성되어 있는지 확인
            return sortedPath.every((p, i) => isSamePoint(p, cycle[i]));
        });

        if (!isDuplicate) {
            cycles.push(sortedPath);
        }
        return;
    }

    // 이미 방문한 노드면 종료 (시작점 제외)
    if (visited.has(currentKey) && currentKey !== startKey) {
        return;
    }

    visited.add(currentKey);
    path.push(node.point);

    // 연결된 모든 벽 탐색
    for (const { otherPoint } of node.walls) {
        const nextKey = pointToKey(otherPoint);

        // 바로 이전 점으로 돌아가는 것 방지
        if (path.length >= 2) {
            const prevPoint = path[path.length - 2];
            if (isSamePoint(otherPoint, prevPoint)) {
                continue;
            }
        }

        findCycles(graph, startKey, nextKey, new Set(visited), [...path], cycles, maxDepth);
    }
}

/**
 * 닫힌 공간 감지 메인 함수
 */
export function detectClosedSpaces(walls: Wall[]): Point2D[][] {
    if (walls.length < 3) return [];

    const graph = buildWallGraph(walls);
    const cycles: Point2D[][] = [];
    const processedStarts = new Set<string>();

    // 각 점에서 시작하여 사이클 찾기
    Object.keys(graph).forEach(startKey => {
        if (processedStarts.has(startKey)) return;

        const node = graph[startKey];
        // 최소 2개의 벽이 연결되어 있어야 사이클 가능
        if (node.walls.length < 2) return;

        findCycles(graph, startKey, startKey, new Set(), [], cycles);
        processedStarts.add(startKey);
    });

    // 면적이 작은 순으로 정렬
    const sortedCycles = cycles
        .filter(cycle => cycle.length >= 3)
        .sort((a, b) => {
            const areaA = Math.abs(calculatePolygonArea(a));
            const areaB = Math.abs(calculatePolygonArea(b));
            return areaA - areaB;
        });

    console.log('📐 정렬된 사이클 정보:');
    sortedCycles.forEach((cycle, idx) => {
        const area = Math.abs(calculatePolygonArea(cycle));
        console.log(`  ${idx + 1}. 점 개수: ${cycle.length}, 면적: ${area.toFixed(2)}m²`);
    });

    // 🆕 최소 사이클만 유지 (다른 사이클의 부분집합이 아닌 것)
    const minimalCycles: Point2D[][] = [];

    for (let i = 0; i < sortedCycles.length; i++) {
        const cycle = sortedCycles[i];
        let isMinimal = true;

        // 이미 추가된 사이클들과 비교
        for (const existing of minimalCycles) {
            // cycle이 existing과 같은 변을 공유하는지 확인
            const sharedEdges = countSharedEdges(cycle, existing);

            // 모든 변을 공유하면 같은 사이클 (중복)
            if (sharedEdges === cycle.length && sharedEdges === existing.length) {
                console.log(`  ❌ 사이클 ${i + 1} 제외: 중복 (${sharedEdges}개 변 공유)`);
                isMinimal = false;
                break;
            }
        }

        // 🆕 더 큰 사이클 제외 (다른 사이클들을 포함하는 큰 사이클)
        // 이 사이클이 다른 이미 추가된 사이클들을 모두 포함하는지 확인
        let containsOtherCycles = false;
        if (minimalCycles.length > 0) {
            // cycle이 기존 사이클들을 포함하는지 확인
            // 🆕 Point-in-polygon 체크를 더 견고하게 하기 위해 Centroid 사용
            const containsCount = minimalCycles.filter(smallerCycle => {
                const centroid = getCentroid(smallerCycle);
                return isPointInsidePolygon(centroid, cycle);
            }).length;

            // 1개 이상의 사이클을 포함하면 외곽선
            if (containsCount >= 1) {
                containsOtherCycles = true;
                console.log(`  ❌ 사이클 ${i + 1} 제외: ${containsCount}개 사이클을 포함하는 외곽선`);
            }
        }

        if (isMinimal && !containsOtherCycles) {
            console.log(`  ✅ 사이클 ${i + 1} 추가`);
            minimalCycles.push(cycle);
        }
    }

    console.log(`🔍 닫힌 공간 감지: 전체 ${sortedCycles.length}개, 최소 ${minimalCycles.length}개`);

    return minimalCycles;
}

/**
 * 다각형의 중심점(Centroid) 계산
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
 * 두 사이클이 공유하는 변의 개수
 */
function countSharedEdges(cycle1: Point2D[], cycle2: Point2D[]): number {
    let count = 0;
    const EPSILON = 1;

    for (let i = 0; i < cycle1.length; i++) {
        const p1 = cycle1[i];
        const p2 = cycle1[(i + 1) % cycle1.length];

        for (let j = 0; j < cycle2.length; j++) {
            const q1 = cycle2[j];
            const q2 = cycle2[(j + 1) % cycle2.length];

            // 같은 변인지 확인 (양방향)
            const sameEdge =
                (Math.abs(p1.x - q1.x) < EPSILON && Math.abs(p1.y - q1.y) < EPSILON &&
                    Math.abs(p2.x - q2.x) < EPSILON && Math.abs(p2.y - q2.y) < EPSILON) ||
                (Math.abs(p1.x - q2.x) < EPSILON && Math.abs(p1.y - q2.y) < EPSILON &&
                    Math.abs(p2.x - q1.x) < EPSILON && Math.abs(p2.y - q1.y) < EPSILON);

            if (sameEdge) {
                count++;
                break;
            }
        }
    }

    return count;
}

/**
 * 특정 점이 다각형 내부에 있는지 확인
 */
export function isPointInsidePolygon(point: Point2D, polygon: Point2D[]): boolean {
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
 * 두 다각형이 같은지 확인 (같은 점들로 구성)
 * 시작점이나 순서가 달라도 같은 다각형이면 true 반환
 */
export function isSamePolygon(poly1: Point2D[], poly2: Point2D[]): boolean {
    if (poly1.length !== poly2.length) return false;
    if (poly1.length === 0) return true;

    const n = poly1.length;

    // poly1의 첫 번째 점이 poly2에서 어디에 있는지 찾기
    let startIndex = -1;
    for (let i = 0; i < n; i++) {
        if (isSamePoint(poly1[0], poly2[i])) {
            startIndex = i;
            break;
        }
    }

    // poly1의 첫 번째 점이 poly2에 없으면 다른 다각형
    if (startIndex === -1) return false;

    // 정방향 비교 (시계방향)
    let forwardMatch = true;
    for (let i = 0; i < n; i++) {
        const idx = (startIndex + i) % n;
        if (!isSamePoint(poly1[i], poly2[idx])) {
            forwardMatch = false;
            break;
        }
    }

    if (forwardMatch) return true;

    // 역방향 비교 (반시계방향)
    let backwardMatch = true;
    for (let i = 0; i < n; i++) {
        const idx = (startIndex - i + n) % n;
        if (!isSamePoint(poly1[i], poly2[idx])) {
            backwardMatch = false;
            break;
        }
    }

    return backwardMatch;
}
