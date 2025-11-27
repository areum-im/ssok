"use client";

import React, { useState, useRef } from "react";
import {
  FileText,
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { SSoKCard } from "@/components/SSoKCard";
import { SSoKButton } from "@/components/design-system/SSoKButton";
import { LayoutResponse } from "@/types";
import { deleteLayout } from "@/app/api/layoutService";
import { useRouter } from "next/navigation"; // Add useRouter

interface DesignsTabProps {
  designs: LayoutResponse[];
  isLoading: boolean;
  onRefresh: () => void; // 디자인 목록 새로고침 함수
}

const DesignsTab: React.FC<DesignsTabProps> = ({
  designs,
  isLoading,
  onRefresh,
}) => {
  // const { user } = useAuth(); // Removed as 'user' is not directly used in this component's current logic
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter(); // Initialize useRouter

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuRef]);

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

  const handleGoToEditor = (layoutId?: string) => {
    if (layoutId) {
      router.push(`/editor/${layoutId}`);
    } else {
      router.push("/editor/new"); // Assuming a path for creating a new layout
    }
    setOpenMenuId(null); // Close dropdown menu after navigation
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
        <SSoKButton variant="primary" onClick={() => handleGoToEditor()}>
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
          onClick={() => handleGoToEditor()}
        >
          <FileText className="w-4 h-4" />새 도면 만들기
        </SSoKButton>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {designs.map((design) => (
          <SSoKCard
            key={design.id}
            className="group hover:shadow-xl transition-all"
          >
            <div className="aspect-video bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-6xl cursor-pointer overflow-hidden rounded-t-xl">
              {/* TODO: 실제 썸네일 이미지로 교체 */}
              {design.thumbnailImage ? (
                <img
                  src={design.thumbnailImage}
                  alt={design.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl">🏠</span> // 기본 썸네일
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-base font-semibold flex-1 cursor-pointer">
                  {design.name}
                </h3>
                <div className="flex items-center gap-2">
                  <div className="relative" ref={menuRef}>
                    {" "}
                    {/* ref 추가 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(
                          openMenuId === design.id ? null : design.id
                        );
                      }}
                      className="p-1.5 rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-muted-foreground" />
                    </button>
                    {openMenuId === design.id && (
                      <div className="absolute right-0 top-full mt-1 bg-card border border-border/30 rounded-xl shadow-lg overflow-hidden z-50 min-w-[120px]">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGoToEditor(design.id);
                          }}
                          className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 group/edit hover:bg-accent/50"
                        >
                          <Edit className="w-3.5 h-3.5 transition-transform group-hover/edit:scale-110 group-hover/edit:text-primary" />
                          <span className="group-hover/edit:text-primary">
                            수정
                          </span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(null);
                            handleDeleteDesign(design.id);
                          }}
                          className="w-full px-4 py-2 text-left text-sm transition-all flex items-center gap-2 group/delete hover:bg-accent/50"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-600 transition-transform group-hover/delete:scale-110" />
                          <span className="text-red-600 group-hover/delete:text-red-700">
                            삭제
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(design.createdAt).toLocaleDateString()}
              </p>
            </div>
          </SSoKCard>
        ))}
      </div>
    </div>
  );
};

export default DesignsTab;
