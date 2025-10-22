// /src/app/page.tsx

"use client"; // 클라이언트 컴포넌트에서만 useRouter를 사용할 수 있습니다.

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Next.js 프로젝트의 루트 페이지 (/) 입니다.
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // 💡 컴포넌트가 마운트될 때 즉시 사용자를 /main 경로로 이동시킵니다.
    router.replace("/main");
  }, [router]);

  // 리다이렉트가 발생하는 동안 로딩 스피너 등을 표시할 수 있습니다.
  return (
    <div className="flex items-center justify-center min-h-screen bg-surface-dark text-white">
      <p>Loading main page...</p>
    </div>
  );
}
