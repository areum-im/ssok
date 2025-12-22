import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Layers,
  User,
  MapPin,
  Home,
  Package,
  CheckCircle2,
  X,
  Receipt,
  Box,
  CheckCircle,
  Clock,
  Car,
  Truck,
  Brain,
  MessageCircle,
  Sofa
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SentQuoteResponse, SceneObject } from '@/types';
import { getLayoutById } from '@/app/api/layoutService';
import dynamic from 'next/dynamic';
import { completeMove } from '@/app/api/requestService';

// 3D 레이아웃 뷰어 동적 임포트
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

interface SentQuoteDetailViewProps {
  quote: SentQuoteResponse;
  onClose: () => void;
  getStatusBadge: (status: string) => React.ReactNode;
  onMoveCompleted?: () => void;
}

export default function SentQuoteDetailView({
  quote,
  onClose,
  getStatusBadge,
  onMoveCompleted
}: SentQuoteDetailViewProps) {
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // 가구 목록 상태
  const [furnitureList, setFurnitureList] = useState<{ name: string; count: number; memos: string[] }[]>([]);
  const [isLoadingLayout, setIsLoadingLayout] = useState(false);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  // BuildingInfo 편의 변수
  const fromInfo: any = quote.fromBuildingInfo || {};
  const toInfo: any = quote.toBuildingInfo || {};

  // 가구 데이터 로딩
  useEffect(() => {
    const fetchFurnitureFromLayout = async () => {
      if (!quote?.layoutId) {
        setFurnitureList([]);
        return;
      }

      try {
        setIsLoadingLayout(true);
        setLayoutError(null);

        // 레이아웃 데이터 조회
        const layoutDataFull = await getLayoutById(quote.layoutId);

        if (layoutDataFull && layoutDataFull.layoutData) {
          const parsed: any = JSON.parse(layoutDataFull.layoutData);
          let parsedData: SceneObject[] = [];

          if (Array.isArray(parsed)) {
            parsedData = parsed;
          } else if (parsed && typeof parsed === 'object') {
            console.log('Layout data is object:', parsed);

            // 1. Check for nested array structures (Prioritize placedItems as requested)
            if (Array.isArray(parsed.placedItems)) {
              parsedData = parsed.placedItems;
            } else if (Array.isArray(parsed.furniture)) {
              parsedData = parsed.furniture;
            } else if (Array.isArray(parsed.objects)) {
              parsedData = parsed.objects;
            } else if (Array.isArray(parsed.sceneObjects)) {
              parsedData = parsed.sceneObjects;
            } else if (Array.isArray(parsed.children)) {
              parsedData = parsed.children;
            } else if (parsed.object && Array.isArray(parsed.object.children)) {
              parsedData = parsed.object.children; // ThreeJS standard export
            } else {
              // 2. Treat as Dictionary/Map (Key-Value pairs)
              const values = Object.values(parsed);
              if (values.length > 0 && typeof values[0] === 'object' && values[0] !== null) {
                const potentialObjects = values as any[];
                if (potentialObjects.some(v => v.modelId)) {
                  parsedData = potentialObjects.filter(v => v.modelId) as SceneObject[];
                }
              }
            }
          }

          if (!parsedData || parsedData.length === 0) {
            console.log("No furniture data found in layout");
          }

          // 가구 아이템 추출 및 카운팅
          const itemCounts: { [key: string]: { count: number; memos: Set<string> } } = {};

          parsedData.forEach(obj => {
            // 이름 우선순위: name -> modelId
            const sourceName = (obj as any).name || obj.modelId;
            if (!sourceName) return;

            // 구조물 필터링
            if (sourceName.includes('wall') || sourceName.includes('floor') || sourceName.includes('window') || sourceName.includes('door')) {
              return;
            }

            // 이름 정제
            let cleanName = sourceName;

            // 파일 경로 형태인 경우 정제 (예: "gltf/furniture/bed_double.gltf")
            if (cleanName.includes('/') || cleanName.includes('.gltf') || cleanName.includes('.glb')) {
              cleanName = cleanName.split('/').pop()?.replace('.gltf', '').replace('.glb', '') || '가구';
            }

            // 언더바, 대시를 공백으로
            cleanName = cleanName.replace(/[-_]/g, ' ');
            // 숫자 접미사 제거 (옵션)
            cleanName = cleanName.replace(/\d+$/, '').trim();

            // 한글 매핑 (필요시 확장)
            const nameMap: { [key: string]: string } = {
              'bed single': '싱글 침대',
              'bed double': '더블 침대',
              'sofa': '소파',
              'table': '테이블',
              'chair': '의자',
              'desk': '책상',
              'bookshelf': '책장',
              'wardrobe': '옷장',
              'tv unit': 'TV 거실장',
              'washing machine': '세탁기',
              'refrigerator': '냉장고',
              'plant': '화분',
              'lamp': '조명',
              'rug': '러그',
              'cabinet': '수납장'
            };

            // 영문 이름에 매핑되는 한글이 있으면 변환
            let displayName = cleanName;
            for (const key in nameMap) {
              if (cleanName.toLowerCase().includes(key)) {
                displayName = nameMap[key];
                break;
              }
            }

            if (displayName === cleanName) {
              // 매핑 실패 시 영문 첫글자 대문자로
              displayName = displayName.charAt(0).toUpperCase() + displayName.slice(1);
            }

            if (!itemCounts[displayName]) {
              itemCounts[displayName] = { count: 0, memos: new Set() };
            }
            itemCounts[displayName].count += 1;
            if (obj.memo) {
              itemCounts[displayName].memos.add(obj.memo);
            }
          });

          // 배열로 변환 및 정렬
          const list = Object.entries(itemCounts).map(([name, data]) => ({
            name: `${name} ${data.count > 1 ? data.count + '개' : ''}`,
            count: data.count,
            memos: Array.from(data.memos)
          }));

          setFurnitureList(list);
        }
      } catch (err) {
        console.error('레이아웃 가구 데이터 로드 실패:', err);
        setLayoutError('가구 목록을 불러올 수 없습니다.');
      } finally {
        setIsLoadingLayout(false);
      }
    };

    fetchFurnitureFromLayout();
  }, [quote.layoutId]);

  // 이사 완료 핸들러
  const handleCompleteMove = async () => {
    if (!confirm('이사가 완료되었습니까? 완료 처리하시겠습니까?')) {
      return;
    }

    setIsCompleting(true);
    try {
      await completeMove(quote.estimateRequestId);
      alert('이사 완료 처리되었습니다. 고객에게 리뷰 작성 알림이 전송됩니다.');

      // 부모 컴포넌트에 완료 사실 알림 (데이터 새로고침)
      if (onMoveCompleted) {
        onMoveCompleted();
      }

      onClose();
    } catch (error: any) {
      console.error('이사 완료 처리 실패:', error);
      const errorMessage = error?.response?.data?.message || '이사 완료 처리에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <SSoKCard className="h-full flex flex-col overflow-hidden border-0 shadow-none sm:border sm:shadow-sm">
      {/* 헤더 */}
      <div className="p-6 border-b border-border/30 sticky top-0 bg-card z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl mb-2 font-bold">{quote.layoutName || '견적 상세'}</h3>
            <div className="flex items-center gap-2">
              <SSoKBadge variant="primary">{quote.moveType}</SSoKBadge>
              {getStatusBadge(quote.status)}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-muted" />
          </button>
        </div>
      </div>

      {/* 컨텐츠 스크롤 영역 */}
      <div className="flex-1 overflow-y-auto bg-slate-50 relative">
        {/* 상단 핵심 요약 배너 */}
        <div className="bg-white p-6 border-b border-border/60">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                  <User className="w-4 h-4" />
                </span>
                <span className="text-lg font-bold text-foreground">{quote.customerName} 고객님</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Calendar className="w-4 h-4" />
                <span>이사 예정일</span>
              </div>
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {quote.moveDate}
              </h2>
            </div>

            {quote.distanceKm && (
              <div className="flex items-center gap-6 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-200">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">이동 거리</p>
                  <p className="text-lg font-bold text-foreground">{quote.distanceKm}km</p>
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">예상 시간</p>
                  <p className="text-lg font-bold text-foreground">{quote.estimatedTravelTime}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6 max-w-4xl mx-auto">

          {/* 0. 내가 보낸 견적 정보 (SentQuoteDetailView 특화) */}
          <section>
            <div className="p-5 rounded-2xl bg-primary/5 border border-primary/20">
              <h4 className="text-lg mb-4 font-bold flex items-center gap-2 text-primary">
                <Receipt className="w-5 h-5" />
                보낸 견적 내용
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-primary/10 pb-3">
                  <span className="text-muted">견적 금액</span>
                  <span className="text-2xl font-bold text-foreground">
                    {quote.quotePrice?.toLocaleString()}원
                  </span>
                </div>

                {/* 선입금/잔금 정보 (SELECTED 또는 DEPOSIT_PAID 상태일 때) */}
                {(quote.status === 'SELECTED' || quote.status === 'DEPOSIT_PAID' || quote.status === 'MOVE_COMPLETED' || quote.status === 'BALANCE_PAID' || quote.status === 'COMPLETED') && quote.quotePrice && (
                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-green-700 font-medium">✓ 선입금 (10%)</span>
                      <span className="text-green-700 font-bold">
                        {Math.floor(quote.quotePrice * 0.1).toLocaleString()}원
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted">잔금 (90%)</span>
                      <span className="font-medium">
                        {(quote.quotePrice - Math.floor(quote.quotePrice * 0.1)).toLocaleString()}원
                      </span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-muted block mb-1">예상 소요 시간</span>
                    <span className="font-medium">{quote.estimatedDuration || '-'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted block mb-1">견적 제출일</span>
                    <span className="font-medium">{quote.quotedAtFormatted}</span>
                  </div>
                </div>

                {quote.vendorMessage && (
                  <div>
                    <span className="text-xs text-muted block mb-1">전달 메시지</span>
                    <p className="text-sm bg-white p-3 rounded-lg border border-primary/10 text-foreground/80 leading-relaxed">
                      {quote.vendorMessage}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 1. 이동 경로 및 작업 환경 */}
          <section>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              이동 경로 및 작업 환경
            </h3>

            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-stretch relative">
              {/* 출발지 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full relative z-10">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-400 rounded-t-2xl" />
                <div className="mb-4">
                  <span className="inline-block px-2 py-1 rounded-md bg-red-50 text-red-600 text-xs font-bold mb-2">출발지</span>
                  <p className="font-bold text-lg leading-snug break-keep">{quote.fromAddress}</p>
                </div>

                <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">층수</span>
                    <span className="font-bold">{fromInfo.floor ? `${fromInfo.floor}층` : '-'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">엘리베이터</span>
                    <span className={fromInfo.isElevatorAvailable ? "text-blue-600 font-bold" : "text-red-500 font-bold"}>
                      {fromInfo.isElevatorAvailable ? "있음" : "없음"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">주차 공간</span>
                    <span className={fromInfo.isParkingAvailable ? "text-blue-600 font-bold" : "text-slate-400"}>
                      {fromInfo.isParkingAvailable ? "가능" : "불가/확인필요"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">사다리차</span>
                    <span className={fromInfo.requiredStairsWork ? "text-orange-600 font-bold" : "text-slate-400"}>
                      {fromInfo.requiredStairsWork ? "필요" : "불필요/가능"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 화살표 */}
              <div className="hidden md:flex flex-col items-center justify-center text-slate-300 relative z-0">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] border-t-2 border-dashed border-slate-300" />
                <div className="bg-slate-50 p-2 rounded-full relative z-10 border border-slate-200">
                  <Truck className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              {/* 도착지 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full relative z-10">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 rounded-t-2xl" />
                <div className="mb-4">
                  <span className="inline-block px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-bold mb-2">도착지</span>
                  <p className="font-bold text-lg leading-snug break-keep">{quote.toAddress}</p>
                </div>

                <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">층수</span>
                    <span className="font-bold">{toInfo.floor ? `${toInfo.floor}층` : '-'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">엘리베이터</span>
                    <span className={toInfo.isElevatorAvailable ? "text-blue-600 font-bold" : "text-red-500 font-bold"}>
                      {toInfo.isElevatorAvailable ? "있음" : "없음"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">주차 공간</span>
                    <span className={toInfo.isParkingAvailable ? "text-blue-600 font-bold" : "text-slate-400"}>
                      {toInfo.isParkingAvailable ? "가능" : "불가/확인필요"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">사다리차</span>
                    <span className={toInfo.requiredStairsWork ? "text-orange-600 font-bold" : "text-slate-400"}>
                      {toInfo.requiredStairsWork ? "필요" : "불필요/가능"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. 이사 물량 상세 */}
          <section>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              이사 물량 상세
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-slate-100">
                <div className="text-center md:text-left">
                  <p className="text-xs text-slate-500 mb-1">총 물량 (CBM)</p>
                  <p className="text-2xl font-bold text-primary">
                    {(quote.totalVolume !== undefined && quote.totalVolume !== null)
                      ? `${quote.totalVolume} CBM`
                      : '정보 없음'}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-xs text-slate-500 mb-1">예상 차량</p>
                  <p className="text-xl font-bold text-foreground break-keep">{quote.estimatedTrucks || '정보 없음'}</p>
                </div>
                <div className="text-center md:text-left col-span-2">
                  <p className="text-xs text-slate-500 mb-1">물량 요약</p>
                  <p className="text-base font-medium text-foreground">{quote.volumeInfo || '상세 물량 정보 없음'}</p>
                </div>
              </div>

              {/* 가구 목록 (Layout Data) */}
              {isLoadingLayout && (
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 text-center text-sm text-slate-500">
                  가구 목록을 불러오는 중...
                </div>
              )}
              {layoutError && (
                <div className="p-6 border-b border-slate-100 bg-red-50/50 text-center text-sm text-red-600">
                  {layoutError}
                </div>
              )}
              {!isLoadingLayout && furnitureList.length > 0 && (
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                  <p className="text-xs text-slate-500 mb-2 font-bold flex items-center gap-1">
                    <Sofa className="w-3 h-3" />
                    가구/가전 목록 (도면 기반)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {furnitureList.map((item, idx) => (
                      <div key={idx} className="flex flex-col gap-1">
                        <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 shadow-sm flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary/60"></span>
                          {item.name}
                        </span>
                        {item.memos.length > 0 && (
                          <div className="ml-2">
                            {item.memos.map((memo, mIdx) => (
                              <p key={mIdx} className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md inline-block mt-0.5 border border-orange-100">
                                └ 📝 {memo}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 도면/사진 정보가 있을 때 */}
              {(quote.pdfUrl || quote.imageUrl || quote.layoutId) && (
                <div className="p-4 bg-slate-50 flex items-center gap-3">
                  {quote.layoutId && (
                    <button
                      onClick={() => setIs3DModalOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold shadow-md hover:bg-violet-700 transition-colors"
                    >
                      <Box className="w-4 h-4" />
                      3D 가구 배치도 보기
                    </button>
                  )}
                  {quote.pdfUrl && (
                    <a
                      href={quote.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition-colors"
                    >
                      <Receipt className="w-4 h-4" />
                      도면 PDF
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 3. AI 분석 및 요청사항 */}
          <section className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Brain className="w-5 h-5 text-violet-600" />
                AI 작업 분석
              </h3>
              <div className="bg-violet-50/50 p-5 rounded-2xl border border-violet-100 h-full">
                {(quote.classifiedTags && quote.classifiedTags.length > 0) && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {quote.classifiedTags.map((tag: string, index: number) => (
                        <span key={index} className="px-3 py-1.5 rounded-lg bg-white text-violet-700 text-xs font-bold border border-violet-200 shadow-sm">
                          #{tag.replace(/^#/, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {quote.summarizedRequests ? (
                  <div>
                    <p className="text-xs font-bold text-violet-400 mb-1">요약 리포트</p>
                    <p className="text-sm text-slate-700 leading-relaxed bg-white/60 p-3 rounded-xl border border-violet-100">
                      {quote.summarizedRequests}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">AI 분석 데이터가 없습니다.</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-slate-600" />
                고객 추가 요청
              </h3>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 h-full">
                {quote.additionalRequests ? (
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {quote.additionalRequests}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic">추가 요청사항이 없습니다.</p>
                )}
              </div>
            </div>
          </section>

          {/* 3D 도면 모달 */}
          {is3DModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="bg-background w-full max-w-6xl h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Box className="w-5 h-5 text-primary" />
                    3D 도면 뷰어
                  </h3>
                  <button
                    onClick={() => setIs3DModalOpen(false)}
                    className="p-2 hover:bg-accent rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 relative">
                  {quote.layoutId ? (
                    <PartnerLayout3DViewer layoutId={quote.layoutId} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      레이아웃 데이터가 없습니다
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 하단 액션 버튼 */}
      <div className="p-4 border-t border-border/30 bg-card sticky bottom-0 z-10 safe-area-bottom">
        <div className="flex gap-3">
          {/* 수락됨(SELECTED/accepted) 상태일 때만 이사 완료 버튼 표시 */}
          {(quote.status === 'SELECTED' || quote.status === 'accepted') && (
            <SSoKButton
              variant="primary"
              className="flex-1 py-3 text-base"
              onClick={handleCompleteMove}
              disabled={isCompleting}
            >
              <CheckCircle2 className="w-5 h-5 mr-2" />
              {isCompleting ? '처리 중...' : '이사 완료 처리'}
            </SSoKButton>
          )}

          {/* 완료됨(COMPLETED) 상태일 때는 완료 메시지 표시 */}
          {quote.status === 'COMPLETED' && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-success/10 border border-success/20 text-success flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">이사 완료됨</span>
            </div>
          )}

          {/* 대기중(pending/REQUESTED) 상태 */}
          {(quote.status === 'pending' || quote.status === 'REQUESTED') && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-warning/10 border border-warning/20 text-warning flex items-center justify-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="font-medium">고객 선택 대기중</span>
            </div>
          )}

          {/* 거절됨(rejected/CANCELED) 상태 */}
          {(quote.status === 'rejected' || quote.status === 'CANCELED') && (
            <div className="flex-1 py-3 px-4 text-base rounded-lg bg-error/10 border border-error/20 text-error flex items-center justify-center gap-2">
              <X className="w-5 h-5" />
              <span className="font-medium">견적 거절됨</span>
            </div>
          )}

          <SSoKButton
            variant="outline"
            className={`${quote.status === 'SELECTED' ||
                quote.status === 'accepted' ||
                quote.status === 'COMPLETED' ||
                quote.status === 'pending' ||
                quote.status === 'REQUESTED' ||
                quote.status === 'rejected' ||
                quote.status === 'CANCELED'
                ? 'flex-1'
                : 'w-full'
              } py-3 text-base`}
            onClick={onClose}
            disabled={isCompleting}
          >
            닫기
          </SSoKButton>
        </div>
      </div>
    </SSoKCard>
  );
}
