import Image from 'next/image';
import Link from 'next/link';

// 찜 목록을 표시하는 UI 컴포넌트입니다.

// 1. 데이터 타입 정의
interface Favorite {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  addedDate: string;
}

// 2. 이 컴포넌트가 받을 props의 타입을 정의합니다.
interface FavoriteListProps {
  favorites: Favorite[];
  onRemove: (id: number) => void;
}

// 3. FavoriteList 컴포넌트 정의
export default function FavoriteList({ favorites, onRemove }: FavoriteListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Link
          href="/favorites"
          className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[#7000E3] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:bg-[rgba(112,0,227,0.05)]"
        >
          View All
        </Link>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-[#FAFAFA] rounded-3xl shadow-[0px_2px_8px_rgba(0,0,0,0.2)] p-12 text-center">
          <p className="text-[#5D5753] font-medium">찜한 항목이 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {favorites.map((favorite) => (
            <div
              key={favorite.id}
              className="group relative overflow-hidden rounded-3xl bg-[#FAFAFA] shadow-[0px_2px_8px_rgba(0,0,0,0.2)] transition-all hover:shadow-[0px_4px_12px_rgba(0,0,0,0.25)] hover:-translate-y-1"
            >
              <Link href={`/products/${favorite.id}`}>
                <div className="relative aspect-square overflow-hidden">
                  <Image
                    src={favorite.imageUrl}
                    alt={favorite.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div className="mb-3">
                    <span className="inline-block rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-sm" style={{ background: 'linear-gradient(90deg, #D360F0, #6841E3)' }}>
                      {favorite.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#212121] mb-2 line-clamp-2 text-lg">{favorite.title}</h3>
                  <p className="text-sm text-[#5D5753]">Added: {favorite.addedDate}</p>
                </div>
              </Link>

              {/* 삭제 버튼 */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onRemove(favorite.id);
                }}
                className="absolute top-3 right-3 rounded-full backdrop-blur-md bg-pink-500/80 hover:bg-pink-500 p-2.5 text-white transition-all shadow-lg"
                aria-label="Remove from favorites"
              >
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
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}