"use client";

import React from "react";

/**
 * 완료 내역 페이지
 * 완료된 작업 및 프로젝트 내역을 확인합니다.
 */
export default function CompletedPage() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">완료 내역</h1>
                    <p className="text-muted-foreground mt-2">
                        완료된 작업 내역을 확인하세요
                    </p>
                </div>

                {/* 임시 컨텐츠 (사용자 UI로 교체 예정) */}
                <div className="bg-card p-8 rounded-xl border border-border text-center">
                    <p className="text-muted-foreground">
                        새로운 UI 컴포넌트로 교체 예정입니다
                    </p>
                </div>
            </div>
        </div>
    );
}
