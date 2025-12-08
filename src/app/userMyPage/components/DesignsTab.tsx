"use client";

import React from "react";
import { FileText } from "lucide-react";
import { SSoKCard } from "@/components/SSoKCard";
import { SSoKButton } from "@/components/design-system/SSoKButton";
import { LayoutResponse } from "@/types";
import { deleteLayout } from "@/app/api/layoutService";
import { useRouter } from "next/navigation";
import DesignCard from "./DesignCard";

interface DesignsTabProps {
  designs: LayoutResponse[];
  isLoading: boolean;
  onRefresh: () => void;
}

const DesignsTab: React.FC<DesignsTabProps> = ({
  designs,
  isLoading,
  onRefresh,
}) => {
  const router = useRouter();

  const handleDeleteDesign = async (designId: string) => {
    if (window.confirm("정말로 이 도면을 삭제하시겠습니까?")) {
      try {
        await deleteLayout(designId);
        alert("도면이 삭제되었습니다.");
        onRefresh();
      } catch (error) {
        console.error("도면 삭제 실패:", error);
        alert("도면 삭제 중 오류가 발생했습니다.");
      }
    }
  };

  const handleCreateNew = () => {
    router.push("/editor/new");
  };

  if (isLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        도면을 불러오는 중...
      </div>
    );
  }

  if (designs.length === 0) {
    return (
      <SSoKCard className="p-12 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <FileText className="w-10 h-10 text-primary" />
        </div>
        <h3 className="text-xl font-bold mb-2">
          아직 저장된 3D 도면이 없습니다
        </h3>
        <p className="text-muted-foreground text-sm mb-6">
          새로운 도면을 만들고 나만의 공간을 디자인해보세요!
        </p>
        <SSoKButton variant="primary" onClick={handleCreateNew}>
          새 도면 만들기
        </SSoKButton>
      </SSoKCard>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">내 3D 도면</h2>
        <SSoKButton
          variant="primary"
          className="flex items-center gap-2"
          onClick={handleCreateNew}
        >
          <FileText className="w-4 h-4" />새 도면 만들기
        </SSoKButton>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {designs.map((design) => (
          <DesignCard
            key={design.id}
            design={design}
            onDelete={handleDeleteDesign}
          />
        ))}
      </div>
    </div>
  );
};

export default DesignsTab;
