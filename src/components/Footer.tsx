import Image from "next/image";

// 푸터 컴포넌트를 정의합니다.
// 특별한 기능이나 상태 관리가 필요 없으므로, 간단하게 JSX만 반환합니다.
export default function Footer() {
  return (
    <footer className="bg-surface-dark border-t border-border-dark text-center py-8">
      <div className="flex justify-center items-center gap-2 mb-4">
        <Image src="/boxmodi.svg" alt="SSoK Logo" width={24} height={24} />
        <span className="font-bold text-white">SSoK</span>
      </div>
      <p className="text-sm text-subtle-dark">© 2025 SSoK. All rights reserved.</p>
    </footer>
  );
}
