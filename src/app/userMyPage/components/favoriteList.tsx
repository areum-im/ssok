// /src/app/userMyPage/components/FavoriteList.tsx
import Link from 'next/link';
import { FavoriteResponse } from '@/types';
import { removeFavorite } from '@/app/api/favoriteService';
import { useState } from 'react';

// 찜 목록을 표시하는 UI 컴포넌트입니다.

// 이 컴포넌트가 받을 props의 타입을 정의합니다.
interface FavoriteListProps {
  favorites: FavoriteResponse[];
  isLoading?: boolean;
  onRefresh?: () => void;
}

// FavoriteList 컴포넌트 정의
export default function FavoriteList({ favorites, isLoading = false, onRefresh }: FavoriteListProps) {
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = async (partnerId: string, name: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(`"${name}"을(를) 찜 목록에서 제거하시겠습니까?`)) {
      return;
    }

    try {
      setRemovingId(partnerId);
      await removeFavorite(partnerId);
      alert('찜 목록에서 제거되었습니다.');
      onRefresh?.();
    } catch (error) {
      console.error('찜 제거 실패:', error);
      alert('찜 제거에 실패했습니다.');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Link
          href="/partners"
          className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[#7000E3] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:bg-[rgba(112,0,227,0.05)]"
        >
          파트너 찾기
        </Link>
      </div>

      {isLoading ? (
        <div className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-12 text-center">
          <p className="text-[#7000E3] font-medium">로딩 중...</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-12 text-center">
          <p className="text-[#5D5753] font-medium">찜한 파트너가 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((favorite) => (
            <Link
              key={favorite.partnerId}
              href={`/partner_detail/${favorite.partnerId}`}
              className="group relative overflow-hidden rounded-3xl bg-[#FAFAFA] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:shadow-[0px_4px_12px_rgba(0,0,0,0.25)] hover:-translate-y-1"
            >
              {/* 프로필 이미지 */}
              <div className="relative aspect-square overflow-hidden">
                {favorite.profileImageUrl ? (
                  <img
                    src={favorite.profileImageUrl}
                    alt={favorite.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-100">
                    <span className="text-4xl">🏢</span>
                  </div>
                )}
              </div>

              {/* 파트너 정보 */}
              <div className="p-5">
                <h3 className="font-bold text-[#212121] mb-2 text-lg">{favorite.name}</h3>

                {/* 평점 & 리뷰 */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-yellow-500">⭐</span>
                  <span className="font-semibold text-[#212121]">{favorite.rating.toFixed(1)}</span>
                  <span className="text-sm text-[#5D5753]">({favorite.reviewCount})</span>
                </div>

                {/* 설명 */}
                <p className="text-sm text-[#5D5753] line-clamp-2 mb-3">{favorite.description}</p>

                {/* 서비스 태그 */}
                {favorite.services && favorite.services.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {favorite.services.slice(0, 3).map((service, idx) => (
                      <span
                        key={idx}
                        className="inline-block rounded-full px-3 py-1 text-xs font-semibold text-white shadow-sm"
                        style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* 찜 제거 버튼 */}
              <button
                onClick={(e) => handleRemove(favorite.partnerId, favorite.name, e)}
                disabled={removingId === favorite.partnerId}
                className="absolute top-3 right-3 rounded-full backdrop-blur-md bg-pink-500/80 hover:bg-pink-500 p-2.5 text-white transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Remove from favorites"
              >
                {removingId === favorite.partnerId ? (
                  <span className="text-xs">...</span>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
