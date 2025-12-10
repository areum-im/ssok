"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import FloorPlanEditor from "@/app/editor/new/floorplan/FloorPlanEditor";
import { getLayoutById } from "@/app/api/layoutService";
import { useEditorStore } from "@/store/editorStore";
import { LayoutResponse } from "@/types";

export default function EditLayoutPage() {
  const params = useParams();
  const router = useRouter();
  const layoutId = params?.layoutId as string;
  const [layout, setLayout] = useState<LayoutResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Store actions
  const resetStore = useEditorStore((state) => state.reset);
  const loadLayoutData = useEditorStore((state) => state.loadLayoutData);

  useEffect(() => {
    // Hide scrollbar on mount
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  useEffect(() => {
    const fetchLayout = async () => {
      if (!layoutId) return;

      try {
        setIsLoading(true);
        const data = await getLayoutById(layoutId);
        setLayout(data);
         // Load data into store
        if (data.layoutData) {
          try {
            const parsedData = JSON.parse(data.layoutData);

            // Reset store first
            resetStore();

            // Load parsed data
            loadLayoutData({
              walls: parsedData.walls || [],
              rooms: parsedData.rooms || [],
              furniture: parsedData.furniture || [],
            });

            // Also set other editor settings if needed
            // e.g. setWallHeight(parsedData.wallHeight || 240);
          } catch (e) {
            console.error("Failed to parse layout data:", e);
            alert("도면 데이터를 불러오는 중 오류가 발생했습니다.");
          }
        }

          // Load data into store
        if (data.layoutData) {
          try {
            const parsedData = JSON.parse(data.layoutData);

            // Reset store first
            resetStore();

            // Load parsed data
            loadLayoutData({
              walls: parsedData.walls || [],
              rooms: parsedData.rooms || [],
              furniture: parsedData.furniture || [],
            });

            // Also set other editor settings if needed
            // e.g. setWallHeight(parsedData.wallHeight || 240);
          } catch (e) {
            console.error("Failed to parse layout data:", e);
            alert("도면 데이터를 불러오는 중 오류가 발생했습니다.");
          }
        }

        // Load data into store
        if (data.layoutData) {
          try {
            const parsedData = JSON.parse(data.layoutData);

            // Reset store first
            resetStore();

            // Load parsed data
            loadLayoutData({
              walls: parsedData.walls || [],
              rooms: parsedData.rooms || [],
              furniture: parsedData.furniture || [],
            });

            // Also set other editor settings if needed
            // e.g. setWallHeight(parsedData.wallHeight || 240);
          } catch (e) {
            console.error("Failed to parse layout data:", e);
            alert("도면 데이터를 불러오는 중 오류가 발생했습니다.");
          }
        }
      } catch (error) {
        console.error("Layout fetch error:", error);
        alert("도면을 찾을 수 없습니다.");
        router.push("/userMyPage");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLayout();
  }, [layoutId, resetStore, loadLayoutData, router]);

  const handleBack = () => {
    // Go back to UserMyPage if that's where we came from, or generic back
    router.push("/userMyPage");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">도면을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!layout) {
    return null; // fetchLayout handles redirect on error
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      <div className="absolute inset-0">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgb(229 231 235 / 0.3) 1px, transparent 1px),
              linear-gradient(to bottom, rgb(229 231 235 / 0.3) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        >
          <FloorPlanEditor
            floorPlan={layout} // 위에서 fetch한 layout 객체를 전달
            mode="draw" // Enable editing tools
            onBack={handleBack}
            initialLayoutId={layoutId} // 수정 모드 시 ID 전달
          />
        </div>
      </div>
    </div>
  );
}
