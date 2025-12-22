import { Point2D, Wall, Room, Furniture, Opening } from '@/store/editorStore';
import { calculateArea, formatArea } from './geometry';

// 그리드 그리기
export const drawGrid = (ctx: CanvasRenderingContext2D, startX: number, startY: number, endX: number, endY: number, scale: number) => {
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1 / scale;

  const gridSize = 50;

  const firstX = Math.floor(startX / gridSize) * gridSize;
  const firstY = Math.floor(startY / gridSize) * gridSize;

  for (let x = firstX; x <= endX; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
    ctx.stroke();
  }

  for (let y = firstY; y <= endY; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();
  }
};

// 점 그리기
export const drawPoint = (ctx: CanvasRenderingContext2D, point: Point2D, color: string, scale: number) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 5 / scale, 0, Math.PI * 2);
  ctx.fill();
};

// 치수 라벨 그리기
export const drawLabel = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, scale: number) => {
  ctx.save();
  ctx.font = `${12 / scale}px sans-serif`;
  const metrics = ctx.measureText(text);
  const padding = 4 / scale;
  const width = metrics.width + padding * 2;
  const height = 20 / scale;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1 / scale;

  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - height / 2, width, height, 4 / scale);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
};

// 🆕 스마트 가이드라인 그리기 (가구 정렬용)
export const drawSmartGuides = (
  ctx: CanvasRenderingContext2D,
  movingFurniture: Furniture,
  allFurniture: Furniture[],
  walls: Wall[],
  scale: number
) => {
  const SNAP_THRESHOLD = 15; // 스냅 감지 거리 (픽셀)
  const guides: { type: 'vertical' | 'horizontal'; position: number; distance?: number }[] = [];

  // 다른 가구들과의 정렬 체크
  allFurniture.forEach(furniture => {
    if (furniture.id === movingFurniture.id) return;

    // X축 정렬 (수직 가이드라인)
    if (Math.abs(furniture.position.x - movingFurniture.position.x) < SNAP_THRESHOLD) {
      guides.push({ type: 'vertical', position: furniture.position.x });
    }

    // Y축 정렬 (수평 가이드라인)
    if (Math.abs(furniture.position.y - movingFurniture.position.y) < SNAP_THRESHOLD) {
      guides.push({ type: 'horizontal', position: furniture.position.y });
    }

    // 거리 표시 (가장 가까운 가구와의 거리)
    const distance = Math.sqrt(
      Math.pow(furniture.position.x - movingFurniture.position.x, 2) +
      Math.pow(furniture.position.y - movingFurniture.position.y, 2)
    );

    if (distance < 200 && distance > 10) {
      // 200px 이내, 10px 이상일 때만 표시
      const midX = (furniture.position.x + movingFurniture.position.x) / 2;
      const midY = (furniture.position.y + movingFurniture.position.y) / 2;

      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1 / scale;
      ctx.setLineDash([3 / scale, 3 / scale]);

      ctx.beginPath();
      ctx.moveTo(furniture.position.x, furniture.position.y);
      ctx.lineTo(movingFurniture.position.x, movingFurniture.position.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 거리 라벨
      const distanceCm = (distance / 0.5).toFixed(0); // px to cm
      drawLabel(ctx, `${distanceCm}cm`, midX, midY, scale);

      ctx.restore();
    }
  });

  // 벽과의 거리 표시
  walls.forEach(wall => {
    // 점과 선분 사이의 최단 거리 계산
    const A = movingFurniture.position.x - wall.start.x;
    const B = movingFurniture.position.y - wall.start.y;
    const C = wall.end.x - wall.start.x;
    const D = wall.end.y - wall.start.y;

    const dot = A * C + B * D;
    const len_sq = C * C + D * D;
    let param = -1;
    if (len_sq !== 0) param = dot / len_sq;

    let nearestX, nearestY;

    if (param < 0) {
      nearestX = wall.start.x;
      nearestY = wall.start.y;
    } else if (param > 1) {
      nearestX = wall.end.x;
      nearestY = wall.end.y;
    } else {
      nearestX = wall.start.x + param * C;
      nearestY = wall.start.y + param * D;
    }

    const distance = Math.sqrt(
      Math.pow(movingFurniture.position.x - nearestX, 2) +
      Math.pow(movingFurniture.position.y - nearestY, 2)
    );

    // 벽과 100px 이내일 때만 거리 표시
    if (distance < 100 && distance > 5) {
      ctx.save();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1 / scale;
      ctx.setLineDash([3 / scale, 3 / scale]);

      ctx.beginPath();
      ctx.moveTo(nearestX, nearestY);
      ctx.lineTo(movingFurniture.position.x, movingFurniture.position.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const midX = (nearestX + movingFurniture.position.x) / 2;
      const midY = (nearestY + movingFurniture.position.y) / 2;

      const distanceCm = (distance / 0.5).toFixed(0); // px to cm
      drawLabel(ctx, `${distanceCm}cm`, midX, midY, scale);

      ctx.restore();
    }
  });

  // 가이드라인 그리기
  ctx.save();
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 1 / scale;
  ctx.setLineDash([5 / scale, 5 / scale]);

  guides.forEach(guide => {
    ctx.beginPath();
    if (guide.type === 'vertical') {
      // 화면 전체를 가로지르는 수직선
      ctx.moveTo(guide.position, -10000);
      ctx.lineTo(guide.position, 10000);
    } else {
      // 화면 전체를 가로지르는 수평선
      ctx.moveTo(-10000, guide.position);
      ctx.lineTo(10000, guide.position);
    }
    ctx.stroke();
  });

  ctx.setLineDash([]);
  ctx.restore();
};

// 🆕 실시간 치수 표시 (벽 그리기/조절 시)
export const drawLiveDimension = (
  ctx: CanvasRenderingContext2D,
  start: Point2D,
  end: Point2D,
  scale: number,
  color: string = '#ef4444'
) => {
  const length = Math.sqrt(
    Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
  );

  const lengthCm = (length / 0.5).toFixed(0); // px to cm
  const lengthM = (length / 50).toFixed(2); // px to m

  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;

  // 각도 계산
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const angleDeg = ((angle * 180 / Math.PI) + 360) % 360;

  // 라벨 위치 조정 (선과 겹치지 않도록)
  const offsetDistance = 20 / scale;
  const labelX = midX + Math.cos(angle + Math.PI / 2) * offsetDistance;
  const labelY = midY + Math.sin(angle + Math.PI / 2) * offsetDistance;

  // 치수선 그리기
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1 / scale;
  ctx.setLineDash([3 / scale, 3 / scale]);

  // 보조선 (양 끝에서 수직으로)
  const perpAngle = angle + Math.PI / 2;
  const tickLength = 10 / scale;

  ctx.beginPath();
  ctx.moveTo(start.x + Math.cos(perpAngle) * tickLength, start.y + Math.sin(perpAngle) * tickLength);
  ctx.lineTo(start.x - Math.cos(perpAngle) * tickLength, start.y - Math.sin(perpAngle) * tickLength);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(end.x + Math.cos(perpAngle) * tickLength, end.y + Math.sin(perpAngle) * tickLength);
  ctx.lineTo(end.x - Math.cos(perpAngle) * tickLength, end.y - Math.sin(perpAngle) * tickLength);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.restore();

  // 치수 라벨 (cm와 m 모두 표시)
  const labelText = parseFloat(lengthCm) < 100 ? `${lengthCm}cm` : `${lengthM}m (${lengthCm}cm)`;

  ctx.save();
  ctx.font = `bold ${14 / scale}px sans-serif`;
  const metrics = ctx.measureText(labelText);
  const padding = 6 / scale;
  const width = metrics.width + padding * 2;
  const height = 24 / scale;

  // 배경 (강조된 스타일)
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(labelX - width / 2, labelY - height / 2, width, height, 4 / scale);
  ctx.fill();

  // 텍스트
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, labelX, labelY);
  ctx.restore();
};

// 방 그리기
export const drawRooms = (ctx: CanvasRenderingContext2D, rooms: Room[],
  selectedId: string | null, scale: number) => {
  // 🔧 rooms가 undefined이거나 배열이 아닌 경우 방어
  if (!rooms || !Array.isArray(rooms)) {
    return;
  }

  rooms.forEach((room) => {
    if (room.points.length < 3) return;

    // 2. 선택 여부 확인
    const isSelected = room.id === selectedId;

    // 3. 선택된 경우 처리
    ctx.fillStyle = isSelected
      ? 'rgba(249, 115, 22, 0.4)'
      : (room.color || 'rgba(96, 165, 250, 0.2)');

    ctx.beginPath();
    ctx.moveTo(room.points[0].x, room.points[0].y);
    for (let i = 1; i < room.points.length; i++) {
      ctx.lineTo(room.points[i].x, room.points[i].y);
    }
    ctx.closePath();
    ctx.fill();

    // 다각형 테두리 및 길이 표시 제거 (Wall 객체가 대신 그림)
    // 단, 방의 영역을 명확히 하기 위해 얇은 테두리는 남길 수 있음.
    // 여기서는 완전히 제거하고 Fill만 남김.
    // ctx.strokeStyle = '#3b82f6';
    // ctx.lineWidth = 2 / scale;
    // ctx.stroke();

    // 꼭짓점 그리기 (선택적)
    // room.points.forEach((point) => {
    //   drawPoint(ctx, point, '#3b82f6', scale);
    // });

    // 방 이름 표시
    if (room.name) {
      const centerX = room.points.reduce((sum, p) => sum + p.x, 0) / room.points.length;
      const centerY = room.points.reduce((sum, p) => sum + p.y, 0) / room.points.length;

      ctx.fillStyle = '#1f2937';
      ctx.font = `bold ${14 / scale}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(room.name, centerX, centerY - (10 / scale));

      const area = calculateArea(room.points);
      ctx.font = `${12 / scale}px sans-serif`;
      ctx.fillStyle = '#4b5563';
      ctx.fillText(formatArea(area), centerX, centerY + (10 / scale));
    }
  });
};

// 가구 그리기
export const drawFurniture = (ctx: CanvasRenderingContext2D, furnitureList: Furniture[], selectedId: string | null, scale: number) => {
  // 🔧 furnitureList가 undefined이거나 배열이 아닌 경우 방어
  if (!furnitureList || !Array.isArray(furnitureList)) {
    return;
  }

  furnitureList.forEach((item) => {
    ctx.save();

    ctx.translate(item.position.x, item.position.y);
    ctx.rotate((item.rotation * Math.PI) / 180);

    const widthPx = item.width * 0.5;
    const depthPx = item.depth * 0.5;

    const isSelected = item.id === selectedId;

    ctx.fillStyle = isSelected ? 'rgba(249, 115, 22, 0.3)' : 'rgba(251, 146, 60, 0.2)';
    ctx.strokeStyle = isSelected ? '#f97316' : '#fb923c';
    ctx.lineWidth = (isSelected ? 2 : 1) / scale;

    ctx.fillRect(-widthPx / 2, -depthPx / 2, widthPx, depthPx);
    ctx.strokeRect(-widthPx / 2, -depthPx / 2, widthPx, depthPx);

    ctx.fillStyle = '#c2410c';
    ctx.font = `${10 / scale}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.name, 0, 0);

    ctx.beginPath();
    ctx.moveTo(0, -depthPx / 2);
    ctx.lineTo(-3 / scale * 2, -depthPx / 2 + 5 / scale * 2); // 화살표 크기도 스케일 고려? 일단 단순화
    // 원본: -3, +5. 스케일 고려 안하면 줌아웃시 안보임.
    // 여기서는 원본 값 유지하되, 필요시 조정. 일단 원본 값 사용.
    ctx.lineTo(-3, -depthPx / 2 + 5);
    ctx.lineTo(3, -depthPx / 2 + 5);
    ctx.closePath();
    ctx.fillStyle = '#f97316';
    ctx.fill();

    ctx.restore();
  });
};

// 벽 그리기
export const drawWalls = (ctx: CanvasRenderingContext2D, walls: Wall[],
  selectedId: string | null, scale: number, wallHeight: number = 250) => {
  // 🔧 walls가 undefined이거나 배열이 아닌 경우 방어
  if (!walls || !Array.isArray(walls)) {
    return;
  }

  // 줌 레벨에 따른 벽 투명도 계산
  // scale 1.5 이하: 완전 불투명 (alpha = 1.0)
  // scale 1.5 ~ 3.0: 점진적 투명화 (alpha = 1.0 → 0.2)
  // scale 3.0 이상: 최대 투명 (alpha = 0.2)
  let wallAlpha = 1.0;
  if (scale > 1.5) {
    if (scale >= 3.0) {
      wallAlpha = 0.2;
    } else {
      // 선형 보간: scale 1.5 → 3.0 = alpha 1.0 → 0.2
      wallAlpha = 1.0 - ((scale - 1.5) / (3.0 - 1.5)) * 0.8;
    }
  }

  walls.forEach((wall) => {
    const isSelected = wall.id === selectedId || (wall.roomId &&
      wall.roomId === selectedId);

    ctx.globalAlpha = wallAlpha;
    ctx.strokeStyle = isSelected ? '#f97316' : '#1f2937';
    ctx.lineWidth = (isSelected ? 6 : 4) / scale;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(wall.start.x, wall.start.y);
    ctx.lineTo(wall.end.x, wall.end.y);
    ctx.stroke();

    // 벽 끝점 색상도 선택 상태에 따라 변경
    const pointColor = isSelected ? '#f97316' : '#64748b';
    drawPoint(ctx, wall.start, pointColor, scale);
    drawPoint(ctx, wall.end, pointColor, scale);

    const midX = (wall.start.x + wall.end.x) / 2;
    const midY = (wall.start.y + wall.end.y) / 2;
    const length = Math.sqrt(
      Math.pow(wall.end.x - wall.start.x, 2) +
      Math.pow(wall.end.y - wall.start.y, 2)
    ) / 50;

    drawLabel(ctx, `${length.toFixed(1)}m`, midX, midY, scale);

    // 문/창문 그리기
    if (wall.openings) {
      wall.openings.forEach(opening => {
        const dx = wall.end.x - wall.start.x;
        const dy = wall.end.y - wall.start.y;
        const angle = Math.atan2(dy, dx);

        const wallLengthPx = Math.sqrt(dx * dx + dy * dy);
        const openingX = wall.start.x + dx * opening.position;
        const openingY = wall.start.y + dy * opening.position;

        ctx.save();
        ctx.translate(openingX, openingY);
        ctx.rotate(angle);

        // 벽을 따라가는 길이(문 너비)
        // 벽을 "지우는" 효과 (배경색 사각형)
        const widthPx = (opening.width * 0.5) * (opening.type === 'door' ? 1.5 : 1);

        // 2D 평면도에서는 벽 두께(약 4~6픽셀)보다 조금 더 두껍게 지우기
        const eraseHeight = 12 / scale;

        ctx.fillStyle = '#f8fafc'; // 배경색과 동일하게
        // 벽 높이에 맞춰 지우기 영역도 조절
        ctx.fillRect(-widthPx / 2, -eraseHeight / 2, widthPx, eraseHeight);

        // 문/창문 심볼 그리기
        // 선택된 아이디면 빨간색, 아니면 원래 색
        const isSelected = opening.id === selectedId;
        ctx.strokeStyle = isSelected ? '#f97316' : '#1e293b';
        ctx.lineWidth = 2 / scale;

        if (opening.type === 'door') {
          // 문: 호 + 선
          // 힌지 위치: 왼쪽 (-widthPx / 2, 0)
          // 열림 방향: 위쪽 (-y 방향)
          // 문 높이는 벽 높이의 80% (1cm = 0.5px)
          const doorSwingLen = widthPx;

          // 문짝 (90도 열린 상태)
          ctx.beginPath();
          ctx.moveTo(-widthPx / 2, 0);
          ctx.lineTo(-widthPx / 2, -doorSwingLen);
          ctx.stroke();

          // 열림 궤적 (호)
          ctx.beginPath();
          // 중심점: 힌지(-widthPx / 2, 0)
          // 반지름: 문 높이
          // 각도: -90도(위) ~ 0도(오른쪽)
          ctx.arc(-widthPx / 2, 0, doorSwingLen, -Math.PI / 2, 0);
          ctx.stroke();
        } else if (opening.type === 'window') {
          // 창문: 사각형 + 중간 선
          // 창문 높이는 벽 높이의 50% (1cm = 0.5px)
          const windowHeightPx = eraseHeight;
          const halfHeight = windowHeightPx / 2;

          ctx.strokeRect(-widthPx / 2, -halfHeight, widthPx, windowHeightPx);
          ctx.fillStyle = '#fff';
          ctx.fillRect(-widthPx / 2, -halfHeight, widthPx, windowHeightPx);

          ctx.beginPath();
          ctx.moveTo(-widthPx / 2, 0);
          ctx.lineTo(widthPx / 2, 0);
          ctx.stroke();
        }

        ctx.restore();
      });
    }
  });

  // globalAlpha 리셋 (다른 요소에 영향 안주도록)
  ctx.globalAlpha = 1.0;
};

// 임시 오프닝(문/창문) 그리기
export const drawTempOpening = (ctx: CanvasRenderingContext2D, opening: {
  type: 'door' | 'window';
  point: Point2D;
  width: number;
  wallId: string;
}, walls: Wall[], scale: number, wallHeight: number = 250) => {
  const wall = walls.find(w => w.id === opening.wallId);
  if (!wall) return;

  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(opening.point.x, opening.point.y);
  ctx.rotate(angle);

  // 문일 때만 1.2배 길게 하고, 창문은 원래 길이 그대로
  const widthPx = (opening.width * 0.5) * (opening.type === 'door' ? 1.5 : 1); // 1cm = 0.5px

  // 미리보기 박스 두께도 얇게(12픽셀) 고정하기
  const heightPx = 12 / scale;
  const halfHeight = heightPx / 2;

  ctx.globalAlpha = 0.5;
  ctx.fillStyle = opening.type === 'door' ? '#ef4444' : '#3b82f6';
  ctx.fillRect(-widthPx / 2, -halfHeight, widthPx, heightPx);

  ctx.restore();
};

// 임시 사각형 그리기
export const drawTempRectangle = (ctx: CanvasRenderingContext2D, start: Point2D, end: Point2D, scale: number) => {
  const width = end.x - start.x;
  const height = end.y - start.y;

  ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
  ctx.fillRect(start.x, start.y, width, height);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2 / scale;
  ctx.setLineDash([5 / scale, 5 / scale]);
  ctx.strokeRect(start.x, start.y, width, height);
  ctx.setLineDash([]);

  drawPoint(ctx, end, '#ef4444', scale);
  drawPoint(ctx, { x: start.x, y: end.y }, '#ef4444', scale);

  const widthM = Math.abs(end.x - start.x) / 50;
  const heightM = Math.abs(end.y - start.y) / 50;

  drawLabel(ctx, `${widthM.toFixed(1)}m`, (start.x + end.x) / 2, Math.min(start.y, end.y) - 15 / scale, scale);
  drawLabel(ctx, `${heightM.toFixed(1)}m`, Math.min(start.x, end.x) - 25 / scale, (start.y + end.y) / 2, scale);
};

// 임시 다각형 그리기
export const drawTempPolygon = (ctx: CanvasRenderingContext2D, points: Point2D[], currentMouse: Point2D | null, scale: number) => {
  if (points.length === 0) return;

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2 / scale;
  ctx.setLineDash([5 / scale, 5 / scale]);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  if (currentMouse) {
    ctx.lineTo(currentMouse.x, currentMouse.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  points.forEach(p => drawPoint(ctx, p, '#ef4444', scale));
  if (currentMouse) drawPoint(ctx, currentMouse, '#ef4444', scale);

  if (points.length >= 2 && currentMouse) {
    const tempPoints = [...points, currentMouse];
    const area = calculateArea(tempPoints);

    const lastPoint = points[points.length - 1];
    const midX = (lastPoint.x + currentMouse.x) / 2;
    const midY = (lastPoint.y + currentMouse.y) / 2;

    drawLabel(ctx, formatArea(area), midX, midY + 20 / scale, scale);

    const length = Math.sqrt(
      Math.pow(currentMouse.x - lastPoint.x, 2) +
      Math.pow(currentMouse.y - lastPoint.y, 2)
    ) / 50;
    drawLabel(ctx, `${length.toFixed(1)}m`, midX, midY - 20 / scale, scale);
  }
};

// 임시 벽 그리기 (직선)
export const drawTempWall = (ctx: CanvasRenderingContext2D, start: Point2D, end: Point2D, scale: number) => {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2 / scale;
  ctx.setLineDash([5 / scale, 5 / scale]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 🆕 실시간 치수 표시 사용
  drawLiveDimension(ctx, start, end, scale, '#ef4444');

  // 끝점 표시
  drawPoint(ctx, end, '#ef4444', scale);
};

// 선택된 방의 꼭짓점(핸들) 그리기
export const drawRoomVertices = (
  ctx: CanvasRenderingContext2D,
  room: { points: { x: number; y: number }[] },
  scale: number
) => {
  room.points.forEach(point => {
    // 외곽선 (흰색)
    ctx.beginPath();
    ctx.arc(point.x, point.y, 8 / scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // 내부 원 (파란색)
    ctx.beginPath();
    ctx.arc(point.x, point.y, 6 / scale, 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();

    // 테두리 
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 1.5 / scale;
    ctx.stroke();
  });
};

// 🆕 감지된 닫힌 공간 그리기 (방 생성 가능한 영역 하이라이트)
export const drawDetectedSpaces = (
  ctx: CanvasRenderingContext2D,
  spaces: Point2D[][],
  highlightedIndex: number | null,
  scale: number
) => {
  spaces.forEach((space, index) => {
    if (space.length < 3) return;

    const isHighlighted = index === highlightedIndex;

    ctx.fillStyle = isHighlighted
      ? 'rgba(34, 197, 94, 0.15)'
      : 'rgba(59, 130, 246, 0.08)';

    ctx.beginPath();
    ctx.moveTo(space[0].x, space[0].y);
    for (let i = 1; i < space.length; i++) {
      ctx.lineTo(space[i].x, space[i].y);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isHighlighted ? '#22c55e' : '#3b82f6';
    ctx.lineWidth = (isHighlighted ? 2 : 1) / scale;
    ctx.setLineDash([8 / scale, 4 / scale]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (isHighlighted) {
      const centerX = space.reduce((sum, p) => sum + p.x, 0) / space.length;
      const centerY = space.reduce((sum, p) => sum + p.y, 0) / space.length;

      ctx.save();
      ctx.font = `bold ${14 / scale}px sans-serif`;
      const text = '더블클릭하여 방 생성';
      const metrics = ctx.measureText(text);
      const padding = 8 / scale;
      const width = metrics.width + padding * 2;
      const height = 28 / scale;

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.roundRect(centerX - width / 2, centerY - height / 2, width, height, 6 / scale);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, centerX, centerY);
      ctx.restore();
    }
  });
};
