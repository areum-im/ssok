'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Save, 
  Undo, 
  Redo, 
  ZoomIn, 
  ZoomOut,
  Box,
  Sofa,
  Bed,
  UtensilsCrossed,
  Monitor,
  Armchair,
  Lamp,
  Download,
  Share2,
  Square,
  Minus,
  RectangleVertical,
  RectangleHorizontal,
  DoorOpen,
  Trash2,
  StickyNote,
  Tag,
  Truck,
  Package,
  Plus,
  Move,
  Walls,
  Grid3x3,
} from 'lucide-react';

interface FloorPlanEditorProps {
  floorPlan: any;
  mode: 'draw' | 'search' | 'ai-scan';
  onBack: () => void;
}

interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  icon: any;
  color: string;
  size: string; // CBM
  status: 'take' | 'dispose' | 'new' | 'disposed'; // disposed 상태 추가
  memo?: string;
  placed?: boolean;
  x?: number;
  y?: number;
  originalId?: string; // 원본 inventory ID 추적
}

type DrawingTool = 'select' | 'wall' | 'room' | 'door' | 'window' | null;

// 내 이삿짐 리스트 (기본 제공)
const myFurnitureInventory: FurnitureItem[] = [
  { id: '1', name: '퀸 침대', category: '침실', icon: Bed, color: '#EC4899', size: '1.2', status: 'take', placed: false },
  { id: '2', name: '3인 소파', category: '거실', icon: Sofa, color: '#3B82F6', size: '0.8', status: 'take', placed: false },
  { id: '3', name: 'TV 55인치', category: '거실', icon: Monitor, color: '#8B5CF6', size: '0.3', status: 'take', placed: false },
  { id: '4', name: '식탁 (4인용)', category: '주방', icon: UtensilsCrossed, color: '#14B8A6', size: '0.6', status: 'take', placed: false },
  { id: '5', name: '낡은 장롱', category: '침실', icon: Box, color: '#64748B', size: '1.5', status: 'take', placed: false },
  { id: '6', name: '책상', category: '서재', icon: Box, color: '#6366F1', size: '0.4', status: 'take', placed: false },
  { id: '7', name: '의자 2개', category: '서재', icon: Armchair, color: '#F59E0B', size: '0.2', status: 'take', placed: false },
  { id: '8', name: '스탠드', category: '침실', icon: Lamp, color: '#F59E0B', size: '0.1', status: 'take', placed: false },
];

// 가구 라이브러리 (새 가구)
const furnitureLibrary = [
  { id: 'lib-1', name: '새 소파', category: '거실', icon: Sofa, color: '#3B82F6', size: '0.9' },
  { id: 'lib-2', name: '새 침대', category: '침실', icon: Bed, color: '#EC4899', size: '1.3' },
  { id: 'lib-3', name: '새 TV장', category: '거실', icon: Box, color: '#10B981', size: '0.5' },
  { id: 'lib-4', name: '새 식탁', category: '주방', icon: UtensilsCrossed, color: '#14B8A6', size: '0.7' },
];

// 도면 그리기 도구
const drawingTools = [
  { id: 'select', name: '선택', icon: Move, color: '#64748B' },
  { id: 'wall', name: '벽 그리기', icon: Minus, color: '#1E293B' },
  { id: 'room', name: '방 그리기', icon: Square, color: '#6366F1' },
  { id: 'door', name: '문', icon: DoorOpen, color: '#10B981' },
  { id: 'window', name: '창문', icon: RectangleHorizontal, color: '#3B82F6' },
];

export default function FloorPlanEditor({ floorPlan, mode, onBack }: FloorPlanEditorProps) {
  const [inventory, setInventory] = useState<FurnitureItem[]>(myFurnitureInventory);
  const [placedItems, setPlacedItems] = useState<FurnitureItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<FurnitureItem | null>(null);
  const [zoom, setZoom] = useState(100);
  const [showMemoModal, setShowMemoModal] = useState(false);
  const [currentMemo, setCurrentMemo] = useState('');
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedTool, setSelectedTool] = useState<DrawingTool>('select');
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<FurnitureItem | null>(null);
  const [history, setHistory] = useState<{ inventory: FurnitureItem[], placedItems: FurnitureItem[] }[]>([]);
  const isDeletingRef = useRef(false);
  const isDraggingRef = useRef(false);
  
  // 모드에 따라 초기 탭 설정
  // draw: 도구 탭으로 시작 (도면 그려야 함)
  // search, ai-scan: 가구 탭으로 시작 (도면 이미 있음)
  const [leftPanelTab, setLeftPanelTab] = useState<'tools' | 'furniture'>(
    mode === 'draw' ? 'tools' : 'furniture'
  );

  // 도구 탭 표시 여부 (draw 모드에서만 표시)
  const showToolsTab = mode === 'draw';

  // Ctrl+Z 실행 취소
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history]);

  // 히스토리 저장
  const saveHistory = () => {
    setHistory(prev => [...prev.slice(-9), { inventory: [...inventory], placedItems: [...placedItems] }]);
  };

  // 실행 취소
  const handleUndo = () => {
    if (history.length > 0) {
      const previousState = history[history.length - 1];
      setInventory(previousState.inventory);
      setPlacedItems(previousState.placedItems);
      setHistory(prev => prev.slice(0, -1));
    }
  };

  // 총 물량 계산 (폐기/새 가구 제외)
  const calculateTotalCBM = () => {
    return inventory
      .filter(item => item.status === 'take' && item.placed)
      .reduce((total, item) => total + parseFloat(item.size), 0)
      .toFixed(1);
  };

  const getTruckSize = () => {
    const cbm = parseFloat(calculateTotalCBM());
    if (cbm < 3) return '1톤 트럭';
    if (cbm < 5) return '2.5톤 트럭';
    if (cbm < 8) return '5톤 트럭';
    return '5톤 이상';
  };

  const handleStatusChange = (id: string, newStatus: 'take' | 'dispose' | 'new' | 'disposed') => {
    saveHistory();
    
    // disposed 상태로 변경 시 캔버스에서도 제거
    if (newStatus === 'disposed') {
      // placedItems에서 해당 originalId를 가진 아이템 제거
      setPlacedItems(placedItems.filter(item => item.originalId !== id));
      
      // inventory 업데이트
      setInventory(inventory.map(item => 
        item.id === id ? { ...item, status: newStatus, placed: false } : item
      ));
    } 
    // disposed에서 dispose로 복원 시
    else if (newStatus === 'dispose') {
      setInventory(inventory.map(item => 
        item.id === id ? { ...item, status: newStatus } : item
      ));
    }
    // 일반 상태 변경
    else {
      setInventory(inventory.map(item => 
        item.id === id ? { ...item, status: newStatus } : item
      ));
    }
  };

  const handleAddToCanvas = (item: FurnitureItem) => {
    saveHistory();
    const newItem = {
      ...item,
      id: `placed-${Date.now()}`,
      originalId: item.id, // 원본 ID 저장
      placed: true,
      x: Math.random() * 60 + 20,
      y: Math.random() * 60 + 20,
    };
    setPlacedItems([...placedItems, newItem]);
    
    // Update inventory if it's from inventory
    if (!item.id.startsWith('lib-')) {
      setInventory(inventory.map(i => 
        i.id === item.id ? { ...i, placed: true } : i
      ));
    }
  };

  const handleAddNewFurniture = (libItem: any) => {
    saveHistory();
    const newItem: FurnitureItem = {
      ...libItem,
      id: `new-${Date.now()}`,
      status: 'new',
      placed: true,
      x: Math.random() * 60 + 20,
      y: Math.random() * 60 + 20,
    };
    setPlacedItems([...placedItems, newItem]);
  };

  const handleAddMemo = () => {
    if (selectedItem && currentMemo) {
      setPlacedItems(placedItems.map(item =>
        item.id === selectedItem.id ? { ...item, memo: currentMemo } : item
      ));
      setInventory(inventory.map(item =>
        item.id === selectedItem.id ? { ...item, memo: currentMemo } : item
      ));
      setShowMemoModal(false);
      setCurrentMemo('');
      setSelectedItem(null);
    }
  };

  const handleDeleteItem = () => {
    if (itemToDelete) {
      // placedItems에서 삭제
      setPlacedItems(placedItems.filter(item => item.id !== itemToDelete.id));
      
      // inventory에서 placed 상태 업데이트 (originalId 사용)
      if (itemToDelete.originalId) {
        setInventory(inventory.map(item => 
          item.id === itemToDelete.originalId ? { ...item, placed: false } : item
        ));
      }
      
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-[#E2E8F0]">
        <div className="max-w-full px-6 md:px-12 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-[#64748B]" />
              </motion.button>
              <div>
                <h2 
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  이삿짐 배치 및 물량 산출
                </h2>
                <p 
                  className="text-[#64748B] text-sm"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  자동 저장 활성화됨
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                onClick={handleUndo}
                disabled={history.length === 0}
                className={`p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors ${history.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Undo className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors opacity-50 cursor-not-allowed" disabled>
                <Redo className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <div className="w-px h-6 bg-[#E2E8F0] mx-2" />
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setZoom(Math.min(zoom + 10, 200))} className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors">
                <ZoomIn className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <span className="text-[#64748B] min-w-[60px] text-center" style={{ fontFamily: 'GmarketSans, sans-serif' }}>{zoom}%</span>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setZoom(Math.max(zoom - 10, 50))} className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors">
                <ZoomOut className="w-5 h-5 text-[#64748B]" />
              </motion.button>
            </div>

            <div className="flex items-center gap-2">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors">
                <Share2 className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors">
                <Download className="w-5 h-5 text-[#64748B]" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center gap-2"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Save className="w-4 h-4" />
                <span className="hidden md:inline">저장</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-180px)]">
        {/* Left Panel - Tools and Furniture Tabs */}
        <div className="w-80 bg-white border-r border-[#E2E8F0] flex flex-col">
          {/* Tab Switcher */}
          <div className="flex border-b border-[#E2E8F0] p-2 gap-2">
            {showToolsTab && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setLeftPanelTab('tools')}
                className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                  leftPanelTab === 'tools'
                    ? 'bg-[#6366F1] text-white shadow-md'
                    : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
                }`}
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                <Grid3x3 className="w-4 h-4" />
                <span className="text-sm">도구</span>
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setLeftPanelTab('furniture')}
              className={`flex-1 px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                leftPanelTab === 'furniture'
                  ? 'bg-[#6366F1] text-white shadow-md'
                  : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#E2E8F0]'
              }`}
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Package className="w-4 h-4" />
              <span className="text-sm">가구</span>
            </motion.button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto">
            {leftPanelTab === 'tools' ? (
              /* Drawing Tools Panel */
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    도면 그리기 도구
                  </h3>
                  <Grid3x3 className="w-5 h-5 text-[#6366F1]" />
                </div>

                <div className="space-y-2">
                  {drawingTools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <motion.button
                        key={tool.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedTool(tool.id as DrawingTool)}
                        className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                          selectedTool === tool.id
                            ? 'bg-[#6366F1]/10 border-[#6366F1]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#6366F1]/50'
                        }`}
                      >
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ 
                            backgroundColor: selectedTool === tool.id ? `${tool.color}20` : `${tool.color}10`
                          }}
                        >
                          <Icon className="w-6 h-6" style={{ color: tool.color }} />
                        </div>
                        <span 
                          className={`${
                            selectedTool === tool.id ? 'text-[#6366F1]' : 'text-[#1E293B]'
                          }`}
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {tool.name}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Instructions */}
                <div className="mt-6 p-4 bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl">
                  <h4 className="text-[#1E293B] mb-2 text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    💡 사용 방법
                  </h4>
                  <ul className="text-[#64748B] text-xs space-y-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    <li>• 벽 그리기: 클릭하여 벽 그리기</li>
                    <li>• 방 그리기: 드래그하여 방 생성</li>
                    <li>• 문/창문: 벽에 클릭하여 추가</li>
                    <li>• 선택: 요소 이동 및 수정</li>
                  </ul>
                </div>
              </div>
            ) : (
              /* Furniture Inventory Panel */
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    내 이삿짐 리스트
                  </h3>
                  <Package className="w-5 h-5 text-[#6366F1]" />
                </div>

                <div className="space-y-2">
                  {inventory.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          item.status === 'disposed'
                            ? 'bg-gray-100 border-gray-300 opacity-50'
                            : item.status === 'dispose' 
                            ? 'bg-red-50 border-red-200 opacity-60' 
                            : item.placed 
                            ? 'bg-green-50 border-green-200'
                            : 'bg-[#F8FAFC] border-[#E2E8F0]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: `${item.color}20` }}
                          >
                            <Icon className="w-5 h-5" style={{ color: item.color }} />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-[#1E293B] text-sm truncate" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.name}
                              </h4>
                              <span className="text-xs text-[#64748B] whitespace-nowrap" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.size} CBM
                              </span>
                            </div>
                            
                            {item.memo && (
                              <div className="mt-1 flex items-center gap-1 text-xs text-[#6366F1]">
                                <StickyNote className="w-3 h-3" />
                                <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>{item.memo}</span>
                              </div>
                            )}

                            <div className="flex gap-1 mt-2">
                              {item.status === 'disposed' ? (
                                // 폐기됨 상태: 복원 버튼만 표시
                                <button
                                  onClick={() => handleStatusChange(item.id, 'take')}
                                  className="px-3 py-1.5 text-xs rounded-lg bg-green-500 text-white hover:bg-green-600"
                                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                >
                                  ✓ 복원
                                </button>
                              ) : (
                                // 일반 상태: 가져감/폐기 버튼
                                <>
                                  <button
                                    onClick={() => handleStatusChange(item.id, 'take')}
                                    className={`px-2 py-1 text-xs rounded-lg ${
                                      item.status === 'take' 
                                        ? 'bg-[#6366F1] text-white' 
                                        : 'bg-[#E2E8F0] text-[#64748B]'
                                    }`}
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    가져감
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(item.id, 'disposed')}
                                    className="px-2 py-1 text-xs rounded-lg bg-[#E2E8F0] text-[#64748B] hover:bg-red-500 hover:text-white"
                                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                  >
                                    폐기
                                  </button>
                                  {!item.placed && item.status === 'take' && (
                                    <button
                                      onClick={() => handleAddToCanvas(item)}
                                      className="px-2 py-1 text-xs rounded-lg bg-green-500 text-white ml-auto"
                                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                                    >
                                      배치
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* New Furniture Library */}
                <div className="mt-6 pt-6 border-t border-[#E2E8F0]">
                  <h4 className="text-[#1E293B] mb-3" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    가구 라이브러리 (새 가구)
                  </h4>
                  <div className="space-y-2">
                    {furnitureLibrary.map((item) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.02 }}
                          onClick={() => handleAddNewFurniture(item)}
                          className="p-3 bg-[#6366F1]/5 border-2 border-[#6366F1]/20 rounded-xl cursor-pointer hover:bg-[#6366F1]/10"
                        >
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${item.color}20` }}
                            >
                              <Icon className="w-5 h-5" style={{ color: item.color }} />
                            </div>
                            <div className="flex-1">
                              <p className="text-[#1E293B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                {item.name}
                              </p>
                              <p className="text-xs text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                                운반 제외 (0 CBM)
                              </p>
                            </div>
                            <Plus className="w-4 h-4 text-[#6366F1]" />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-[#F8FAFC]">
            <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="editor-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#6366F1" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#editor-grid)" />
            </svg>
          </div>

          <div className="relative w-full h-full flex items-center justify-center" style={{ transform: `scale(${zoom / 100})` }}>
            {placedItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  drag
                  dragMomentum={false}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  className="absolute cursor-move"
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  onDragStart={() => {
                    isDraggingRef.current = true;
                  }}
                  onDragEnd={() => {
                    // 드래그 종료 후 짧은 지연을 두고 플래그 리셋
                    setTimeout(() => {
                      isDraggingRef.current = false;
                    }, 100);
                  }}
                  onTap={() => {
                    // 드래그 중이거나 삭제 중일 때는 메모 모달 열지 않음
                    if (!isDeletingRef.current && !isDraggingRef.current) {
                      setSelectedItem(item);
                      setShowMemoModal(true);
                    }
                    isDeletingRef.current = false;
                  }}
                  onHoverStart={() => setHoveredItemId(item.id)}
                  onHoverEnd={() => setHoveredItemId(null)}
                >
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center shadow-lg relative"
                    style={{ 
                      backgroundColor: item.status === 'new' ? `${item.color}20` : `${item.color}40`, 
                      border: `2px ${item.status === 'new' ? 'dashed' : 'solid'} ${item.color}` 
                    }}
                  >
                    <Icon className="w-8 h-8" style={{ color: item.color }} />
                    {item.memo && (
                      <div className="absolute -top-2 -right-2 w-5 h-5 bg-[#6366F1] rounded-full flex items-center justify-center">
                        <StickyNote className="w-3 h-3 text-white" />
                      </div>
                    )}
                    {hoveredItemId === item.id && (
                      <motion.div 
                        className="absolute -top-2 -left-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center cursor-pointer z-10" 
                        onTapStart={() => {
                          isDeletingRef.current = true;
                          saveHistory();
                          setItemToDelete(item);
                          setShowDeleteModal(true);
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <Trash2 className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {placedItems.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                <Box className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
                <p className="text-[#64748B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  왼쪽에서 가구를 선택하여 배치해보세요
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Panel - Summary */}
        <div className="w-80 bg-white border-l border-[#E2E8F0] overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                예상 물량
              </h3>
              <Truck className="w-5 h-5 text-[#6366F1]" />
            </div>

            <div className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl p-6 text-white mb-4">
              <p className="text-sm opacity-90 mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                총 물량
              </p>
              <h2 className="text-3xl mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {calculateTotalCBM()} CBM
              </h2>
              <p className="text-sm opacity-90" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                {getTruckSize()}
              </p>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-[#F8FAFC] rounded-xl">
                <div className="flex justify-between mb-1">
                  <span className="text-[#64748B] text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    가져갈 가구
                  </span>
                  <span className="text-[#1E293B]" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {inventory.filter(i => i.status === 'take').length}개
                  </span>
                </div>
              </div>

              <div className="p-3 bg-red-50 rounded-xl">
                <div className="flex justify-between mb-1">
                  <span className="text-red-600 text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    폐기할 가구
                  </span>
                  <span className="text-red-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {inventory.filter(i => i.status === 'dispose').length}개
                  </span>
                </div>
              </div>

              <div className="p-3 bg-green-50 rounded-xl">
                <div className="flex justify-between mb-1">
                  <span className="text-green-600 text-sm" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    새 가구 (운반 제외)
                  </span>
                  <span className="text-green-600" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {placedItems.filter(i => i.status === 'new').length}개
                  </span>
                </div>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-6 py-4 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              견적 요청하기
            </motion.button>
          </div>
        </div>
      </div>

      {/* Memo Modal */}
      <AnimatePresence>
        {showMemoModal && selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowMemoModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
            >
              <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                메모 추가: {selectedItem.name}
              </h3>
              <textarea
                value={currentMemo}
                onChange={(e) => setCurrentMemo(e.target.value)}
                placeholder='예: "머리 방향 창문 쪽", "파손 주의"'
                className="w-full h-32 p-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none resize-none"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              />
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowMemoModal(false)}
                  className="flex-1 py-2 border-2 border-[#E2E8F0] rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  취소
                </button>
                <button
                  onClick={handleAddMemo}
                  className="flex-1 py-2 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  저장
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && itemToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
            >
              <h3 className="text-[#1E293B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                삭제 확인
              </h3>
              <p className="text-[#64748B] mb-4" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                "{itemToDelete.name}"을(를) 삭제하시겠습니까?
              </p>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2 border-2 border-[#E2E8F0] rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  취소
                </button>
                <button
                  onClick={handleDeleteItem}
                  className="flex-1 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  삭제
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}