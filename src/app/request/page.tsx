"use client";

import React, { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { SSoKButton } from "@/components/design-system/SSoKButton";
import { SSoKAlert } from "@/components/design-system/SSoKAlert";
import { SSoKProgressBar } from "@/components/design-system/SSoKProgressBar";
import { SSoKModal } from "@/components/design-system/SSoKModal";

import {
  RequestFormProvider,
  useRequestForm,
} from "./context/RequestFormContext";

// 컴포넌트 import
import Step1Layout from "./components/steps/Step1Layout";
import Step2MoveInfo from "./components/steps/Step2MoveInfo";
import Step3Details from "./components/steps/Step3Details";
import Step4Method from "./components/steps/Step4Method";
import Step5Contact from "./components/steps/Step5Contact";
import LayoutSelectModal from "./components/modals/LayoutSelectModal";
import CompanySelectModal from "./components/modals/CompanySelectModal";
import RequestNavigation from "./components/RequestNavigation";

const STEPS = [
  { label: "3D 배치 선택", description: "(선택사항)" },
  { label: "이사 정보", description: "주소 및 날짜" },
  { label: "짐 목록 확인", description: "3D 배치 기반" },
  { label: "견적 방식", description: "업체 선택 방법" },
  { label: "최종 확인", description: "정보 확인 및 제출" },
];

// 임시 3D 배치 데이터 (실제로는 API에서 가져올 데이터)
const MOCK_3D_LAYOUTS = [
  {
    id: "1",
    name: "신림동 원룸",
    type: "원룸",
    area: "20평",
    createdAt: "2025.01.15",
    thumbnail:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop",
  },
  {
    id: "2",
    name: "강남 투룸 이사 계획",
    type: "투룸",
    area: "30평",
    createdAt: "2025.01.10",
    thumbnail:
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop",
  },
];

function QuoteRequestForm() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    currentStep,
    formData,
    partners,
    userLayouts,
    setFormData,
    handleInputChange,
    handleBuildingInfoChange,
    handleCheckboxChange,
    handleBuildingCheckboxChange,
    handlePhoneChange,
    handleNext,
    handlePrevious,
    handleSubmit,
    showLoginAlert,
    setShowLoginAlert,
  } = useRequestForm();

  const [show3DLayoutModal, setShow3DLayoutModal] = useState(false);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companySearchQuery, setCompanySearchQuery] = useState("");
  const [layoutSearchQuery, setLayoutSearchQuery] = useState("");

  const handleNextWithModal = async (e?: React.FormEvent) => {
    if (currentStep === STEPS.length) {
      if (e) {
        await handleSubmit(e);
      }
    } else {
      handleNext();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Progress Bar */}
        <div className="mb-12">
          <SSoKProgressBar steps={STEPS} currentStep={currentStep} />
        </div>

        <main className="space-y-6">
          {currentStep === 1 && (
            <Step1Layout onOpenLayoutModal={() => setShow3DLayoutModal(true)} />
          )}
          {currentStep === 2 && <Step2MoveInfo />}
          {currentStep === 3 && <Step3Details />}
          {currentStep === 4 && (
            <Step4Method onOpenCompanyModal={() => setShowCompanyModal(true)} />
          )}
          {currentStep === 5 && <Step5Contact />}

          <RequestNavigation
            currentStep={currentStep}
            totalSteps={STEPS.length}
            onPrevious={handlePrevious}
            onNext={handleNextWithModal}
          />
        </main>
      </div>

      <LayoutSelectModal
        isOpen={show3DLayoutModal}
        onClose={() => setShow3DLayoutModal(false)}
        layouts={isAuthenticated ? userLayouts : MOCK_3D_LAYOUTS}
        selectedLayoutId={formData.layoutId}
        onSelectLayout={(layoutId) =>
          setFormData((prev) => ({ ...prev, layoutId }))
        }
        searchQuery={layoutSearchQuery}
        onSearchChange={setLayoutSearchQuery}
        onClearSelection={() => {
          setFormData((prev) => ({ ...prev, layoutId: "" }));
          setShow3DLayoutModal(false);
          setLayoutSearchQuery("");
        }}
      />

      <CompanySelectModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        partners={partners}
        selectedVendorIds={formData.designatedVendorIds || []}
        onToggleCompany={(companyId) => {
          const newVendorIds = formData.designatedVendorIds?.includes(companyId)
            ? formData.designatedVendorIds.filter(
                (id: string) => id !== companyId
              )
            : [...(formData.designatedVendorIds || []), companyId];
          setFormData((prev) => ({
            ...prev,
            designatedVendorIds: newVendorIds,
          }));
        }}
        searchQuery={companySearchQuery}
        onSearchChange={setCompanySearchQuery}
        onClearSelection={() => {
          setFormData((prev) => ({ ...prev, designatedVendorIds: [] }));
          setShowCompanyModal(false);
          setCompanySearchQuery("");
        }}
      />

      <SSoKModal
        isOpen={showLoginAlert}
        onClose={() => setShowLoginAlert(false)}
        title="로그인이 필요합니다"
      >
        <div className="space-y-6">
          <SSoKAlert>
            <p>견적 요청을 계속하려면 로그인이 필요합니다.</p>
            <p className="mt-2 text-sm text-muted">
              로그인 후 마이페이지에서 3D 배치를 선택하실 수 있습니다.
            </p>
          </SSoKAlert>
          <div className="flex gap-3 justify-end">
            <SSoKButton
              type="button"
              variant="ghost"
              onClick={() => setShowLoginAlert(false)}
            >
              취소
            </SSoKButton>
            <SSoKButton
              type="button"
              variant="primary"
              onClick={() => router.push("/login")}
            >
              로그인하기
            </SSoKButton>
          </div>
        </div>
      </SSoKModal>
    </div>
  );
}

export default function QuoteRequestPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">로딩 중...</div>}>
      <RequestFormProvider>
        <QuoteRequestForm />
      </RequestFormProvider>
    </Suspense>
  );
}
