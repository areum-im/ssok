import Image from 'next/image';
import Link from 'next/link';
import { LayoutResponse } from '@/types'; // HW가 추가
import { deleteLayout } from '@/app/api/layoutService'; // HW가 추가
import { useState } from 'react'; // HW가 추가

// 3D 디자인 목록을 표시하는 UI 컴포넌트입니다.

// HW가 수정 - Design 타입 삭제하고 LayoutResponse 사용

// 2. 이 컴포넌트가 받을 props의 타입을 정의합니다.
// designs 배열을 필수로 받도록 설정합니다.
interface DesignListProps {
  designs: LayoutResponse[]; // HW가 수정 - Design[] → LayoutResponse[]
  isLoading?: boolean; // HW가 추가
  onRefresh?: () => void; // HW가 추가 - 삭제 후 목록 새로고침용
}

// 3. DesignList 컴포넌트 정의 (HW가 수정)
// props로 받은 designs 배열을 사용하여 디자인 목록을 렌더링합니다.
export default function DesignList({ designs, isLoading = false, onRefresh }: DesignListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(`"${name}" 디자인을 정말 삭제하시겠습니까?`)) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteLayout(id);
      alert('삭제되었습니다.');
      onRefresh?.();
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('삭제에 실패했습니다.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(id).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000); // 2초 후 메시지 초기화
    }, (err) => {
      console.error('ID 복사 실패:', err);
      alert('ID 복사에 실패했습니다.');
    });
  };

  return (
    <section className="mb-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">Your 3D Space Designs</h2>
        <Link
          href="/editor"
          className="flex items-center gap-2 rounded bg-ssok-silver px-4 py-2 text-sm font-bold text-black transition-opacity hover:opacity-90"
        >
          + New Design
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-white/60">
          <p>로딩 중...</p>
        </div>
      ) : designs.length === 0 ? (
        <div className="text-center py-12 text-white/60">
          <p className="mb-4">저장된 디자인이 없습니다.</p>
          <Link
            href="/editor"
            className="inline-block rounded bg-ssok-silver px-6 py-3 text-sm font-bold text-black transition-opacity hover:opacity-90"
          >
            첫 디자인 만들기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((design) => (
            <Link
              key={design.id}
              href={`/editor?layoutId=${design.id}`}
              className="group relative overflow-hidden rounded-lg aspect-video cursor-pointer bg-gray-800 shadow-lg"
            >
              {design.thumbnailImage ? (
                <img
                  src={design.thumbnailImage}
                  alt={design.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                  <span className="text-white/40">이미지 없음</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
                <h3 className="font-bold text-white truncate">{design.name}</h3>
                <p className="text-sm text-white/80">
                  수정일: {new Date(design.updatedAt).toLocaleDateString('ko-KR')}
                </p>
                
                {/* ID 정보 및 복사 버튼 */}
                <div className="text-xs text-white/70 flex items-center gap-2 flex-wrap">
                  <span className="font-mono bg-black/40 px-2 py-1 rounded">{design.id}</span>
                  <button
                    onClick={(e) => handleCopy(design.id, e)}
                    className="px-3 py-1 bg-ssok-silver/20 hover:bg-ssok-silver/40 rounded text-white text-xs font-bold transition-colors"
                  >
                    {copiedId === design.id ? '복사됨!' : 'ID 복사'}
                  </button>
                </div>
              </div>
              {/* 삭제 버튼 - 우측 상단으로 이동 */}
              <button
                onClick={(e) => handleDelete(design.id, design.name, e)}
                disabled={deletingId === design.id}
                className="absolute top-2 right-2 px-2 py-1 bg-red-600/80 hover:bg-red-600 rounded-full text-white text-xs font-bold transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed z-10"
                title="삭제"
              >
                {deletingId === design.id ? '...' : 'X'}
              </button>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}