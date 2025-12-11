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
  Send,
  MessageCircle,
  CheckCircle,
  Clock,
  Truck,
  Brain,
  Phone,
  Sofa
} from 'lucide-react';
import { getLayoutById } from '@/app/api/layoutService';
import { SceneObject, PartnerEstimateDisplayData } from '@/types';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';
import { SSoKSelect } from '@/components/design-system/SSoKSelect';
import dynamic from 'next/dynamic';

// 3D 레이아웃 뷰어 동적 임포트
const PartnerLayout3DViewer = dynamic(() => import('./PartnerLayout3DViewer'), {
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-slate-100 text-muted">3D 뷰어 로딩중...</div>
});

interface DetailViewProps {
  selectedRequest: PartnerEstimateDisplayData;
  requestType: 'reverse' | 'direct';
  onClose: () => void;
  is3DModalOpen: boolean;
  setIs3DModalOpen: (open: boolean) => void;
  // Form props
  quotePrice: string;
  setQuotePrice: (val: string) => void;
  estimatedDuration: string;
  setEstimatedDuration: (val: string) => void;
  availableTime: string;
  setAvailableTime: (val: string) => void;
  vendorMessage: string;
  setVendorMessage: (val: string) => void;
  isSubmitting: boolean;
  submitSuccess: boolean;
  handleSubmitQuote: () => void;
  handleRejectQuote: () => void;
  getStatusBadge: (status: string) => React.ReactNode;
}

export default function RequestDetailView({
  selectedRequest,
  requestType,
  onClose,
  is3DModalOpen,
  setIs3DModalOpen,
  quotePrice,
  setQuotePrice,
  estimatedDuration,
  setEstimatedDuration,
  availableTime,
  setAvailableTime,
  vendorMessage,
  setVendorMessage,
  isSubmitting,
  submitSuccess,
  handleSubmitQuote,
  handleRejectQuote,
  getStatusBadge
}: DetailViewProps) {
  const [furnitureList, setFurnitureList] = useState<{ name: string; count: number; memos: string[] }[]>([]);
  const [isLoadingLayout, setIsLoadingLayout] = useState(false);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  React.useEffect(() => {
    const fetchFurnitureFromLayout = async () => {
      if (!selectedRequest?.layoutId) {
        setFurnitureList([]);
        return;
      }

      try {
        setIsLoadingLayout(true);
        setLayoutError(null);

        // 레이아웃 데이터 조회
        const layoutDataFull = await getLayoutById(selectedRequest.layoutId);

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
              // ... 추가 매핑
            };

            // 영문 이름에 매핑되는 한글이 있으면 변환, 없으면 영문 그대로 사용하되 첫글자 대문자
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
  }, [selectedRequest?.layoutId]);

  if (!selectedRequest) return null;

  return (
    <SSoKCard className="h-full flex flex-col overflow-hidden border-0 shadow-none sm:border sm:shadow-sm">
      {/* 헤더 */}
      <div className="p-6 border-b border-border/30 sticky top-0 bg-card z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl mb-2 font-bold">{selectedRequest.design}</h3>
            <div className="flex items-center gap-2">
              <SSoKBadge variant="primary">{selectedRequest.moveType}</SSoKBadge>
              {getStatusBadge(selectedRequest.status)}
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
                {selectedRequest.customerPhone && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-border/50 shadow-sm">
                    <Phone className="w-5 h-5 text-muted flex-shrink-0" />
                    <span className="text-base font-medium">{selectedRequest.customerPhone}</span>
                  </div>
                )}
                <span className="text-lg font-bold text-foreground">{selectedRequest.customerName} 고객님</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                <Calendar className="w-4 h-4" />
                <span>이사 예정일</span>
              </div>
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {selectedRequest.moveDate}

              </h2>
            </div>

            {selectedRequest.distanceKm && (
              <div className="flex items-center gap-6 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-200">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">이동 거리</p>
                  <p className="text-lg font-bold text-foreground">{selectedRequest.distanceKm}km</p>
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">예상 시간</p>
                  <p className="text-lg font-bold text-foreground">{selectedRequest.estimatedTravelTime}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6 max-w-4xl mx-auto">
          {/* 1. 이동 경로 및 작업 환경 (좌우 비교) */}
          <section>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              이동 경로 및 작업 환경
            </h3>

            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-stretch relative">
              {/* 출발지 카드 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full relative z-10">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-400 rounded-t-2xl" />
                <div className="mb-4">
                  <span className="inline-block px-2 py-1 rounded-md bg-red-50 text-red-600 text-xs font-bold mb-2">출발지</span>
                  <p className="font-bold text-lg leading-snug break-keep">{selectedRequest.fromAddress}</p>
                </div>

                <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">층수</span>
                    <span className="font-bold">{selectedRequest.fromBuildingInfo?.floor ? `${selectedRequest.fromBuildingInfo.floor}층` : '-'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">엘리베이터</span>
                    <span className={selectedRequest.fromBuildingInfo?.isElevatorAvailable ? "text-blue-600 font-bold" : "text-red-500 font-bold"}>
                      {selectedRequest.fromBuildingInfo?.isElevatorAvailable ? "있음" : "없음"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">주차 공간</span>
                    <span className={selectedRequest.fromBuildingInfo?.isParkingAvailable ? "text-blue-600 font-bold" : "text-slate-400"}>
                      {selectedRequest.fromBuildingInfo?.isParkingAvailable ? "가능" : "불가/확인필요"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">사다리차</span>
                    <span className={selectedRequest.fromBuildingInfo?.requiredStairsWork ? "text-orange-600 font-bold" : "text-slate-400"}>
                      {selectedRequest.fromBuildingInfo?.requiredStairsWork ? "필요" : "불필요/가능"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 화살표 (데스크탑) */}
              <div className="hidden md:flex flex-col items-center justify-center text-slate-300 relative z-0">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] border-t-2 border-dashed border-slate-300" />
                <div className="bg-slate-50 p-2 rounded-full relative z-10 border border-slate-200">
                  <Truck className="w-5 h-5 text-slate-400" />
                </div>
              </div>

              {/* 도착지 카드 */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full relative z-10">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 rounded-t-2xl" />
                <div className="mb-4">
                  <span className="inline-block px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-bold mb-2">도착지</span>
                  <p className="font-bold text-lg leading-snug break-keep">{selectedRequest.toAddress}</p>
                </div>

                <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">층수</span>
                    <span className="font-bold">{selectedRequest.toBuildingInfo?.floor ? `${selectedRequest.toBuildingInfo.floor}층` : '-'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">엘리베이터</span>
                    <span className={selectedRequest.toBuildingInfo?.isElevatorAvailable ? "text-blue-600 font-bold" : "text-red-500 font-bold"}>
                      {selectedRequest.toBuildingInfo?.isElevatorAvailable ? "있음" : "없음"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">주차 공간</span>
                    <span className={selectedRequest.toBuildingInfo?.isParkingAvailable ? "text-blue-600 font-bold" : "text-slate-400"}>
                      {selectedRequest.toBuildingInfo?.isParkingAvailable ? "가능" : "불가/확인필요"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500">사다리차</span>
                    <span className={selectedRequest.toBuildingInfo?.requiredStairsWork ? "text-orange-600 font-bold" : "text-slate-400"}>
                      {selectedRequest.toBuildingInfo?.requiredStairsWork ? "필요" : "불필요/가능"}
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
                    {(selectedRequest.totalVolume !== undefined && selectedRequest.totalVolume !== null)
                      ? `${selectedRequest.totalVolume} CBM`
                      : '정보 없음'}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-xs text-slate-500 mb-1">예상 차량</p>
                  <p className="text-xl font-bold text-foreground break-keep">{selectedRequest.estimatedTrucks || '정보 없음'}</p>
                </div>
                <div className="text-center md:text-left col-span-2">
                  <p className="text-xs text-slate-500 mb-1">물량 요약</p>
                  <p className="text-base font-medium text-foreground">{selectedRequest.volumeInfo || '상세 물량 정보 없음'}</p>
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
              {(selectedRequest.pdfUrl || selectedRequest.imageUrl || selectedRequest.layoutId) && (
                <div className="p-4 bg-slate-50 flex items-center gap-3">
                  {selectedRequest.layoutId && (
                    <button
                      onClick={() => setIs3DModalOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-bold shadow-md hover:bg-violet-700 transition-colors"
                    >
                      <Box className="w-4 h-4" />
                      3D 가구 배치도 보기
                    </button>
                  )}
                  {selectedRequest.pdfUrl && (
                    <a
                      href={selectedRequest.pdfUrl}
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
                {(selectedRequest.classifiedTags && selectedRequest.classifiedTags.length > 0) && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {selectedRequest.classifiedTags.map((tag: string, index: number) => (
                        <span key={index} className="px-3 py-1.5 rounded-lg bg-white text-violet-700 text-xs font-bold border border-violet-200 shadow-sm">
                          #{tag.replace(/^#/, '')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {selectedRequest.summarizedRequests ? (
                  <div>
                    <p className="text-xs font-bold text-violet-400 mb-1">요약 리포트</p>
                    <p className="text-sm text-slate-700 leading-relaxed bg-white/60 p-3 rounded-xl border border-violet-100">
                      {selectedRequest.summarizedRequests}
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
                {selectedRequest.additionalRequests ? (
                  <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {selectedRequest.additionalRequests}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic">추가 요청사항이 없습니다.</p>
                )}
              </div>
            </div>
          </section>

          {/* 3D 도면 모달 (유지) */}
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
                  {selectedRequest.layoutId ? (
                    <PartnerLayout3DViewer layoutId={selectedRequest.layoutId} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      레이아웃 데이터가 없습니다
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 견적 제출 폼 (유지) */}
          {selectedRequest.status === 'requested' && (
            <div className="pb-10 pt-4 border-t border-dashed border-slate-200 mt-8">
              <h4 className="text-xl mb-6 font-bold flex items-center gap-2">
                <Receipt className="w-6 h-6 text-primary" />
                견적서 작성
              </h4>
              {submitSuccess && (
                <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center gap-2 animate-pulse">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-bold">견적이 성공적으로 제출되었습니다!</span>
                </div>
              )}
              <div className="grid md:grid-cols-2 gap-6 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">견적 금액 (원) <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        value={quotePrice}
                        onChange={(e) => setQuotePrice(e.target.value)}
                        className="w-full pl-4 pr-8 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-bold text-xl outline-none"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">원</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">예상 소요 시간</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['2-3시간', '3-4시간', '4-5시간', '5-6시간', '종일', '협의'].map(time => (
                        <button
                          key={time}
                          onClick={() => setEstimatedDuration(time)}
                          className={`py-2 rounded-lg text-sm font-medium border transition-all ${estimatedDuration === time ? 'bg-primary text-white border-primary' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">작업 시작 가능 시간</label>
                    <select
                      value={availableTime}
                      onChange={(e) => setAvailableTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                    >
                      <option value="">시간 선택</option>
                      <option value="08:00">오전 08:00</option>
                      <option value="09:00">오전 09:00</option>
                      <option value="10:00">오전 10:00</option>
                      <option value="11:00">오전 11:00</option>
                      <option value="12:00">오후 12:00</option>
                      <option value="13:00">오후 01:00</option>
                      <option value="14:00">오후 02:00</option>
                      <option value="15:00">오후 03:00</option>
                      <option value="flexible">시간 협의 가능</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">파트너 코멘트 (선택)</label>
                    <textarea
                      placeholder="고객님께 전달할 특별한 메시지나 강점을 어필해보세요."
                      rows={3}
                      value={vendorMessage}
                      onChange={(e) => setVendorMessage(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 하단 액션 버튼 */}
      <div className="p-4 border-t border-border/30 bg-card sticky bottom-0 space-y-2 z-10 safe-area-bottom">
        {selectedRequest.status === 'requested' ? (
          <>
            <SSoKButton
              variant="primary"
              className="w-full py-3.5 text-base font-bold shadow-lg shadow-primary/20"
              onClick={handleSubmitQuote}
              disabled={isSubmitting || !quotePrice}
            >
              <Send className="w-5 h-5 mr-2" />
              {isSubmitting ? '제출 중...' : '견적 제출하기'}
            </SSoKButton>
            <div className="flex gap-2">
              <SSoKButton variant="ghost" className="flex-1">
                <MessageCircle className="w-4 h-4 mr-1.5" />
                문의하기
              </SSoKButton>
              <SSoKButton
                variant="outline"
                className="flex-1 text-error hover:bg-error/10 hover:border-error"
                onClick={handleRejectQuote}
              >
                <X className="w-4 h-4 mr-1.5" />
                거절하기
              </SSoKButton>
            </div>
          </>
        ) : selectedRequest.status === 'submitted' ? (
          <div className="text-center p-4 bg-primary/10 rounded-xl">
            <CheckCircle className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm font-bold text-primary">견적을 제출했습니다</p>
            <p className="text-xs text-muted mt-1">고객의 답변을 기다리고 있습니다</p>
          </div>
        ) : (
          <div className="text-center p-4 bg-accent/30 rounded-xl">
            <Clock className="w-8 h-8 text-muted mx-auto mb-2" />
            <p className="text-sm font-bold text-muted">마감된 요청입니다</p>
          </div>
        )}
      </div>
    </SSoKCard>
  );
}
