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
    <section className="mb-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">찜 목록</h2>
        <Link 
          href="/favorites"
          className="flex items-center gap-2 rounded border border-ssok-silver/50 bg-ssok-silver/10 px-4 py-2 text-sm font-bold text-ssok-silver transition-colors hover:bg-ssok-silver/20"
        >
          View All
        </Link>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-lg border border-border-dark bg-surface-dark p-12 text-center">
          <p className="text-white/60">찜한 항목이 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {favorites.map((favorite) => (
            <div 
              key={favorite.id} 
              className="group relative overflow-hidden rounded-lg bg-surface-dark border border-border-dark transition-all hover:border-ssok-silver/50"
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
                <div className="p-4">
                  <div className="mb-2">
                    <span className="inline-block rounded-full bg-ssok-silver/20 px-2 py-1 text-xs font-medium text-ssok-silver">
                      {favorite.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-white mb-1 line-clamp-2">{favorite.title}</h3>
                  <p className="text-sm text-white/60">Added: {favorite.addedDate}</p>
                </div>
              </Link>
              
              {/* 삭제 버튼 */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onRemove(favorite.id);
                }}
                className="absolute top-2 right-2 rounded-full bg-black/60 p-2 text-white/80 transition-all hover:bg-black/80 hover:text-white backdrop-blur-sm"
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
    </section>
  );
}