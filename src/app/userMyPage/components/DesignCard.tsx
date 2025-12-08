
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
} from "lucide-react";
import { SSoKCard } from "@/components/SSoKCard";
import { LayoutResponse } from "@/types";

interface DesignCardProps {
  design: LayoutResponse;
  onDelete: (id: string) => void;
}

const DesignCard: React.FC<DesignCardProps> = ({ design, onDelete }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 메뉴가 열려있을 때만 외부 클릭 감지
      if (isMenuOpen && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const handleGoToEditor = () => {
    router.push(`/editor/${design.id}`);
    setIsMenuOpen(false);
  };

  return (
    <SSoKCard className="group hover:shadow-xl transition-all">
      <div
        className="aspect-video bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center text-6xl cursor-pointer overflow-hidden rounded-t-xl"
        onClick={handleGoToEditor}
      >
        {design.imageUrl || design.thumbnailImage ? (
          <img
            src={design.imageUrl || design.thumbnailImage || ""}
            alt={design.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-4xl">🏠</span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3
            className="text-base font-semibold flex-1 cursor-pointer hover:text-primary transition-colors"
            onClick={handleGoToEditor}
          >
            {design.name}
          </h3>
          <div className="flex items-center gap-2">
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMenuOpen(!isMenuOpen);
                }}
                className={`p-1.5 rounded-lg transition-colors ${isMenuOpen ? 'bg-accent' : 'hover:bg-accent/50'}`}
              >
                <MoreVertical className="w-4 h-4 text-muted-foreground" />
              </button>
              {isMenuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-card border border-border/30 rounded-xl shadow-lg overflow-hidden z-50 min-w-[120px]">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGoToEditor();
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
                      setIsMenuOpen(false);
                      onDelete(design.id);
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
  );
};

export default DesignCard;
