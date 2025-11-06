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
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Link
          href="/editor"
          className="flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all"
          style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #926CE0, #5F39CA)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #D360F0, #6841E3)'}
        >
          + New Design
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center py-12 bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
          <p className="text-[#7000E3] font-medium">로딩 중...</p>
        </div>
      ) : designs.length === 0 ? (
        <div className="text-center py-12 bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)]">
          <p className="mb-4 text-[#5D5753]">저장된 디자인이 없습니다.</p>
          <Link
            href="/editor"
            className="inline-block rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all"
            style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #926CE0, #5F39CA)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'linear-gradient(90deg, #D360F0, #6841E3)'}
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
              className="group relative overflow-hidden rounded-3xl aspect-video cursor-pointer bg-[#FAFAFA] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:shadow-[0px_4px_12px_rgba(0,0,0,0.25)] hover:-translate-y-1"
            >
              {design.thumbnailImage ? (
                <img
                  src={design.thumbnailImage}
                  alt={design.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                  <span className="text-purple-400 font-medium">이미지 없음</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 via-purple-500/20 to-transparent"></div>
              <div className="absolute bottom-0 left-0 right-0 p-5 space-y-2">
                <h3 className="font-bold text-white truncate text-lg">{design.name}</h3>
                <p className="text-sm text-white/90">
                  수정일: {new Date(design.updatedAt).toLocaleDateString('ko-KR')}
                </p>

                {/* ID 정보 및 복사 버튼 */}
                <div className="text-xs text-white/80 flex items-center gap-2 flex-wrap">
                  <span className="font-mono backdrop-blur-md bg-white/20 px-3 py-1.5 rounded-xl">{design.id}</span>
                  <button
                    onClick={(e) => handleCopy(design.id, e)}
                    className="px-3 py-1.5 backdrop-blur-md bg-white/30 hover:bg-white/40 rounded-xl text-white text-xs font-semibold transition-all"
                  >
                    {copiedId === design.id ? '복사됨!' : 'ID 복사'}
                  </button>
                </div>
              </div>
              {/* 삭제 버튼 - 우측 상단으로 이동 */}
              <button
                onClick={(e) => handleDelete(design.id, design.name, e)}
                disabled={deletingId === design.id}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center backdrop-blur-md bg-red-500/80 hover:bg-red-500 rounded-full text-white text-sm font-bold transition-all opacity-0 group-hover:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed z-10 shadow-lg"
                title="삭제"
              >
                {deletingId === design.id ? '...' : '×'}
              </button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}