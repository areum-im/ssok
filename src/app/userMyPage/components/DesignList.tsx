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
  const [deletingId, setDeletingId] = useState<string | null>(null); // HW가 추가 - 삭제 중인 항목 ID

  // HW가 추가 - 삭제 핸들러
  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.preventDefault(); // Link 클릭 방지
    e.stopPropagation();

    if (!window.confirm(`"${name}" 디자인을 정말 삭제하시겠습니까?`)) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteLayout(id);
      alert('삭제되었습니다.');
      onRefresh?.(); // 목록 새로고침
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('삭제에 실패했습니다.');
    } finally {
      setDeletingId(null);
    }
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

      {/* HW가 추가 - 로딩 및 빈 상태 처리 */}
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
          {/* 부모로부터 받은 designs 배열을 map 함수로 순회하며 각 디자인을 카드로 렌더링합니다. */}
          {designs.map((design) => (
            <Link
              key={design.id}
              href={`/editor?layoutId=${design.id}`}
              className="group relative overflow-hidden rounded-lg aspect-video cursor-pointer"
            >
              {/* HW가 수정 - 썸네일 이미지 렌더링 */}
              {design.thumbnailImage ? (
                <img
                  src={design.thumbnailImage}
                  alt={design.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-gray-800 flex items-center justify-center">
                  <span className="text-white/40">이미지 없음</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    {/* HW가 수정 - 필드 매핑 변경 */}
                    <h3 className="font-bold text-white truncate">{design.name}</h3>
                    <p className="text-sm text-white/80">
                      {new Date(design.updatedAt).toLocaleDateString('ko-KR')}
                    </p>
                  </div>
                  {/* HW가 추가 - 삭제 버튼 */}
                  <button
                    onClick={(e) => handleDelete(design.id, design.name, e)}
                    disabled={deletingId === design.id}
                    className="px-3 py-1 bg-red-600/80 hover:bg-red-600 rounded text-white text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                    title="삭제"
                  >
                    {deletingId === design.id ? '삭제중...' : '삭제'}
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}