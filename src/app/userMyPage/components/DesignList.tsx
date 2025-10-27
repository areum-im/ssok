import Image from 'next/image';
import Link from 'next/link';

// 3D 디자인 목록을 표시하는 UI 컴포넌트입니다.

// 1. 데이터 타입을 부모 컴포넌트와 동일하게 정의합니다.
interface Design {
  id: number;
  title: string;
  lastUpdated: string;
  imageUrl: string;
}

// 2. 이 컴포넌트가 받을 props의 타입을 정의합니다.
// designs 배열을 필수로 받도록 설정합니다.
interface DesignListProps {
  designs: Design[];
}

// 3. DesignList 컴포넌트 정의
// props로 받은 designs 배열을 사용하여 디자인 목록을 렌더링합니다.
export default function DesignList({ designs }: DesignListProps) {
  return (
    <section className="mb-12">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-white">Your 3D Space Designs</h2>
        <Link 
          href="/designs"
          className="flex items-center gap-2 rounded bg-ssok-silver px-4 py-2 text-sm font-bold text-black transition-opacity hover:opacity-90"
        >
          View All
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* 부모로부터 받은 designs 배열을 map 함수로 순회하며 각 디자인을 카드로 렌더링합니다. */}
        {designs.map((design) => (
          <Link 
            key={design.id} 
            href={`/designs/${design.id}`}
            className="group relative overflow-hidden rounded-lg aspect-video cursor-pointer"
          >
            <Image
              src={design.imageUrl}
              alt={design.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-4">
              <h3 className="font-bold text-white">{design.title}</h3>
              <p className="text-sm text-white/80">Last updated: {design.lastUpdated}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}