'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from "next/navigation";
import { useAuth } from '@/context/AuthContext';
import { Home, Package, FileText, User, ChevronLeft, ChevronRight, Box, Star, Building2, Search } from 'lucide-react';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKInput } from '@/components/design-system/SSoKInput';
import { SSoKTextarea } from '@/components/design-system/SSoKTextarea';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { SSoKProgressBar } from '@/components/design-system/SSoKProgressBar';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { getPartnerList, submitEstimateRequest } from "@/app/api/requestService";
import { getLayouts } from "@/app/api/layoutService";
import { BuildingInfo, EstimateRequest } from "@/types/request";
import { Partner, LayoutResponse } from "@/types";

// 컴포넌트 import
import Step1Layout from './components/steps/Step1Layout';
import Step2MoveInfo from './components/steps/Step2MoveInfo';
import Step3Details from './components/steps/Step3Details';
import Step4Method from './components/steps/Step4Method';
import Step5Contact from './components/steps/Step5Contact';
import ConfirmModal from './components/modals/ConfirmModal';
import LayoutSelectModal from './components/modals/LayoutSelectModal';
import CompanySelectModal from './components/modals/CompanySelectModal';
import RequestNavigation from './components/RequestNavigation';

const USE_MOCK_DATA = false;

const initialBuildingState: BuildingInfo = {
  floor: 0, // 사용자가 입력하도록 0으로 초기화
  isElevatorAvailable: true,
  buildingType: "아파트",
  isParkingAvailable: true,
  requiredStairsWork: false,
};

const STEPS = [
  { label: '3D 배치 선택', description: '(선택사항)' },
  { label: '이사 정보', description: '주소 및 날짜' },
  { label: '상세 정보', description: '건물 및 짐 정보' },
  { label: '견적 방식', description: '업체 선택 방법' },
  { label: '연락처 정보', description: '요청사항 및 연락처' },
];

// 임시 3D 배치 데이터 (실제로는 API에서 가져올 데이터)
const MOCK_3D_LAYOUTS = [
  {
    id: '1',
    name: '신림동 원룸',
    type: '원룸',
    area: '20평',
    createdAt: '2025.01.15',
    thumbnail: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=400&h=300&fit=crop',
  },
  {
    id: '2',
    name: '강남 투룸 이사 계획',
    type: '투룸',
    area: '30평',
    createdAt: '2025.01.10',
    thumbnail: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop',
  },
  {
    id: '3',
    name: '용산 오피스텔',
    type: '오피스텔',
    area: '25평',
    createdAt: '2025.01.05',
    thumbnail: 'https://images.unsplash.com/photo-1527359443443-84a48aec73d2?w=400&h=300&fit=crop',
  },
];





export default function QuoteRequestPage() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [show3DLayoutModal, setShow3DLayoutModal] = useState(false);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showLoginAlert, setShowLoginAlert] = useState(false);

  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(!USE_MOCK_DATA);

  const [userLayouts, setUserLayouts] = useState<LayoutResponse[]>([]);
  const [isLoadingLayouts, setIsLoadingLayouts] = useState(false);

  const [companySearchQuery, setCompanySearchQuery] = useState('');
  const [layoutSearchQuery, setLayoutSearchQuery] = useState('');

  // API와 UI 상태를 모두 포함하는 새로운 formData 구조
  const [formData, setFormData] = useState({
    // API `EstimateRequest` DTO 필드
    requestMethod: "AUCTION" as "AUCTION" | "DIRECT",
    designatedVendorIds: [] as string[],
    layoutId: "",
    moveDate: "",
    fromAddress: "",
    toAddress: "",
    additionalRequests: "",
    volumeInfo: "5톤", // 이전 UI에는 없었으므로 임시값 설정
    fromBuildingInfo: initialBuildingState,
    toBuildingInfo: initialBuildingState,

    // UI 전용 상태 필드
    fromAddressDetail: "",
    toAddressDetail: "",
    moveType: "studio",
    boxCount: "20",
    name: '',
    phone: '',
    emailLocal: '',
    emailDomain: 'naver.com',
    customEmailDomain: '',
    // UI의 체크박스 상태를 임시 저장
    fromElevator: true,
    toElevator: true,
    hasParking: true,
    hasLargeFurniture: false,
    needsPacking: false,
  });

  // 일반적인 input 변경 핸들러 (1단계 깊이)
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 중첩된 BuildingInfo 상태 변경을 위한 핸들러
  const handleBuildingInfoChange = (
    field: 'fromBuildingInfo' | 'toBuildingInfo',
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [name]: value,
      }
    }));
  };

  // 체크박스 변경 핸들러 (상세 정보 단계용)
  const handleCheckboxChange = (name: keyof typeof formData, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleBuildingCheckboxChange = (
    field: 'fromBuildingInfo' | 'toBuildingInfo',
    name: keyof BuildingInfo,
    checked: boolean
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [name]: checked,
      }
    }));
  };

  // 전화번호 자동 하이픈 추가
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    let formattedValue = '';

    if (value.length <= 3) {
      formattedValue = value;
    } else if (value.length <= 7) {
      formattedValue = `${value.slice(0, 3)}-${value.slice(3)}`;
    } else if (value.length <= 11) {
      formattedValue = `${value.slice(0, 3)}-${value.slice(3, 7)}-${value.slice(7)}`;
    } else {
      formattedValue = `${value.slice(0, 3)}-${value.slice(3, 7)}-${value.slice(7, 11)}`;
    }

    setFormData(prev => ({ ...prev, phone: formattedValue }));
  };

  // 파트너 목록 가져오기
  useEffect(() => {
    if (!USE_MOCK_DATA) {
      const fetchPartners = async () => {
        try {
          setIsLoadingPartners(true);
          const partnerList = await getPartnerList();
          setPartners(partnerList.partners || []);
          console.log('✅ Successfully loaded partners:', partnerList.partners?.length || 0);
        } catch (error: any) {
          // 401 에러 (인증 실패)는 비회원에게 예상된 동작이므로 에러가 아님
          if (error?.response?.status === 401) {
            console.log('ℹ️ Non-authenticated user. Partner list for direct selection will be empty.');
            setPartners([]); // 파트너 목록을 빈 배열로 설정
          } else {
            // 그 외의 실제 에러는 콘솔에 출력
            console.error("❌ Failed to load partners:", error);
            setPartners([]); // 에러 발생 시에도 빈 배열로 설정하여 UI 깨짐 방지
          }
        } finally {
          setIsLoadingPartners(false);
        }
      };
      fetchPartners();
    }
  }, []);

  // 로그인한 사용자의 3D 배치 목록 가져오기
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const fetchUserLayouts = async () => {
        try {
          setIsLoadingLayouts(true);
          const layouts = await getLayouts();
          setUserLayouts(layouts);
          console.log('✅ Successfully loaded user layouts:', layouts.length);
        } catch (error: any) {
          console.error("❌ Failed to load 3D layouts:", error);

          // 401 에러 (인증 실패) 처리
          if (error?.response?.status === 401) {
            console.warn('⚠️  Authentication failed (401). User may need to re-login.');
            // 빈 배열로 설정하여 UI는 정상 작동하도록 함
            setUserLayouts([]);
          } else {
            // 기타 에러도 빈 배열로 처리
            setUserLayouts([]);
          }
        } finally {
          setIsLoadingLayouts(false);
        }
      };
      fetchUserLayouts();
    } else {
      // 비로그인 상태에서는 MOCK 데이터 사용
      console.log('ℹ️  User not authenticated, will use MOCK layouts');
    }
  }, [isAuthenticated, isLoading]);

  // 각 Step의 유효성 검사 함수
  const validateStep = (step: number): boolean => {
    console.log(`========== [validateStep] Checking step ${step} ==========`);
    console.log('[validateStep] Current formData:', JSON.stringify(formData, null, 2));

    switch (step) {
      case 1:
        // Step 1: 로그인 상태에서는 3D 배치 필수 선택
        console.log('[Step 1] Checking 3D layout selection...');
        console.log('[Step 1] isAuthenticated:', isAuthenticated, 'layoutId:', formData.layoutId);

        if (isAuthenticated) {
          // 로그인 상태: 3D 배치 필수
          if (!formData.layoutId || !formData.layoutId.trim()) {
            console.log('[Step 1] ❌ Failed: No 3D layout selected (logged in user)');
            alert("로그인 상태에서는 3D 배치 선택이 필수입니다. 마이페이지에 저장된 3D 배치를 선택해주세요.");
            return false;
          }
          console.log('[Step 1] ✅ 3D layout selected');
          return true;
        } else {
          // 비로그인 상태: 다음 단계로 진행 불가 (handleNext에서 처리)
          console.log('[Step 1] ✅ Non-authenticated user (will be handled in handleNext)');
          return true;
        }

      case 2:
        // Step 2: 출발지, 도착지, 날짜, 층수 필수
        console.log('[Step 2] Validating move information...');

        if (!formData.fromAddress || !formData.fromAddress.trim()) {
          console.log('[Step 2] ❌ Failed: fromAddress is empty');
          alert("출발지 주소를 입력해주세요.");
          return false;
        }

        if (!formData.toAddress || !formData.toAddress.trim()) {
          console.log('[Step 2] ❌ Failed: toAddress is empty');
          alert("도착지 주소를 입력해주세요.");
          return false;
        }

        if (!formData.moveDate) {
          console.log('[Step 2] ❌ Failed: moveDate is empty');
          alert("이사 희망 날짜를 선택해주세요.");
          return false;
        }

        // 날짜 유효성 검사: 과거 날짜 불가
        const selectedDate = new Date(formData.moveDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        console.log('[Step 2] Checking date - selected:', selectedDate, 'today:', today);
        if (selectedDate < today) {
          console.log('[Step 2] ❌ Failed: date is in the past');
          alert("과거 날짜는 선택할 수 없습니다. 오늘 이후의 날짜를 선택해주세요.");
          return false;
        }

        console.log('[Step 2] Checking floors - from:', formData.fromBuildingInfo.floor, 'to:', formData.toBuildingInfo.floor);
        if (!formData.fromBuildingInfo.floor || formData.fromBuildingInfo.floor <= 0) {
          console.log('[Step 2] ❌ Failed: fromBuildingInfo.floor is invalid');
          alert("출발지 층수를 입력해주세요.");
          return false;
        }

        if (!formData.toBuildingInfo.floor || formData.toBuildingInfo.floor <= 0) {
          console.log('[Step 2] ❌ Failed: toBuildingInfo.floor is invalid');
          alert("도착지 층수를 입력해주세요.");
          return false;
        }

        console.log('[Step 2] ✅ All validations passed');
        return true;

      case 3:
        // Step 3: 건물 정보는 체크박스이므로 항상 통과 (선택사항)
        console.log('[Step 3] ✅ Always passes (building details are optional)');
        return true;

      case 4:
        // Step 4: DIRECT 방식일 경우 업체 선택 필수
        console.log('[Step 4] Checking request method:', formData.requestMethod);
        if (formData.requestMethod === "DIRECT") {
          console.log('[Step 4] DIRECT mode - checking vendors:', formData.designatedVendorIds);
          if (!formData.designatedVendorIds || formData.designatedVendorIds.length === 0) {
            console.log('[Step 4] ❌ Failed: No vendors selected in DIRECT mode');
            alert("직접 선택 방식을 선택하셨습니다. 최소 1개 이상의 업체를 선택해주세요.");
            return false;
          }
        }
        console.log('[Step 4] ✅ Validation passed');
        return true;

      case 5:
        // Step 5: 이름, 전화번호, 이메일 필수
        console.log('[Step 5] Validating contact information...');
        console.log('[Step 5] name:', formData.name, 'phone:', formData.phone, 'emailLocal:', formData.emailLocal);

        if (!formData.name || !formData.name.trim()) {
          console.log('[Step 5] ❌ Failed: name is empty');
          alert("이름을 입력해주세요.");
          return false;
        }

        if (!formData.phone || !formData.phone.trim()) {
          console.log('[Step 5] ❌ Failed: phone is empty');
          alert("전화번호를 입력해주세요.");
          return false;
        }

        // 전화번호 형식 검사 (최소 10자리)
        const phoneDigits = formData.phone.replace(/\D/g, '');
        console.log('[Step 5] Phone digits count:', phoneDigits.length);
        if (phoneDigits.length < 10) {
          console.log('[Step 5] ❌ Failed: phone number too short');
          alert("올바른 전화번호를 입력해주세요.");
          return false;
        }

        if (!formData.emailLocal || !formData.emailLocal.trim()) {
          console.log('[Step 5] ❌ Failed: emailLocal is empty');
          alert("이메일을 입력해주세요.");
          return false;
        }

        // 커스텀 도메인 선택 시 입력 확인
        if (formData.emailDomain === 'custom' && (!formData.customEmailDomain || !formData.customEmailDomain.trim())) {
          console.log('[Step 5] ❌ Failed: custom email domain is empty');
          alert("이메일 도메인을 입력해주세요.");
          return false;
        }

        console.log('[Step 5] ✅ All validations passed');
        return true;

      default:
        console.log(`[Step ${step}] ✅ Default case - always passes`);
        return true;
    }
  };

  const handleNext = () => {
    console.log('handleNext called, currentStep:', currentStep);
    console.log('formData:', formData);

    // Step 1에서 비로그인 상태일 경우 로그인 필요 알림
    if (currentStep === 1 && !isAuthenticated) {
      setShowLoginAlert(true);
      return;
    }

    // 현재 Step 유효성 검사
    const isValid = validateStep(currentStep);
    console.log('Validation result for step', currentStep, ':', isValid);

    if (!isValid) {
      console.log('Validation failed, stopping navigation');
      return;
    }

    if (currentStep < STEPS.length) {
      console.log('Moving to next step');
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // 마지막 단계에서 다음 버튼 누르면 모달 열기
      console.log('Opening confirm modal');
      setShowConfirmModal(true);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: 전체 폼에 대한 유효성 검사 추가

    const requestData: EstimateRequest = {
      requestMethod: formData.requestMethod,
      designatedVendorIds: formData.designatedVendorIds,
      layoutId: formData.layoutId || "",
      moveDate: formData.moveDate,
      fromAddress: `${formData.fromAddress} ${formData.fromAddressDetail}`,
      toAddress: `${formData.toAddress} ${formData.toAddressDetail}`,
      additionalRequests: formData.additionalRequests,
      volumeInfo: formData.volumeInfo,
      fromBuildingInfo: {
        ...formData.fromBuildingInfo,
        floor: Number(formData.fromBuildingInfo.floor)
      },
      toBuildingInfo: {
        ...formData.toBuildingInfo,
        floor: Number(formData.toBuildingInfo.floor)
      },
    };

    // TODO: name, phone, email 필드는 DTO에 없으므로 백엔드와 협의 필요
    console.log("제출될 최종 데이터:", requestData);
    console.log("UI 전용 데이터 (제출되지 않음):", {
      name: formData.name,
      phone: formData.phone,
      email: `${formData.emailLocal}@${formData.emailDomain === 'custom' ? formData.customEmailDomain : formData.emailDomain}`,
    });

    try {
      const response = await submitEstimateRequest(requestData);
      if (response && response.id) {
        alert("✔️ 견적 요청이 성공적으로 접수되었습니다. 내 견적 목록 페이지로 이동합니다.");
        router.push('/resultList');
      } else {
        throw new Error("API 응답에서 견적 ID를 찾을 수 없습니다.");
      }
    } catch (error) {
      console.error("견적 요청 제출 실패:", error);
      alert("견적 요청 제출에 실패했습니다. 콘솔을 확인해주세요.");
    } finally {
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border/30">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <h1 className="text-foreground">견적 요청하기</h1>
          <p className="mt-2 text-muted">3D 배치를 기반으로 정확한 이사 견적을 받아보세요</p>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-card border-b border-border/30">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <SSoKProgressBar steps={STEPS} currentStep={currentStep} />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Steps */}
        {currentStep === 1 && (
          <Step1Layout
            layoutId={formData.layoutId}
            layouts={isAuthenticated ? userLayouts : MOCK_3D_LAYOUTS}
            onOpenLayoutModal={() => setShow3DLayoutModal(true)}
            isAuthenticated={isAuthenticated}
          />
        )}

        {currentStep === 2 && (
          <Step2MoveInfo
            formData={formData}
            onInputChange={handleInputChange}
            onValueChange={(value: string) => setFormData(prev => ({ ...prev, moveType: value }))}
            onBuildingInfoChange={handleBuildingInfoChange}
          />
        )}

        {currentStep === 3 && (
          <Step3Details
            formData={formData}
            onBuildingCheckboxChange={handleBuildingCheckboxChange}
            onCheckboxChange={handleCheckboxChange}
            onInputChange={handleInputChange}
            onParkingChange={(checked: boolean) => {
              const isAvailable = !checked;
              setFormData(prev => ({
                ...prev,
                fromBuildingInfo: { ...prev.fromBuildingInfo, isParkingAvailable: isAvailable },
                toBuildingInfo: { ...prev.toBuildingInfo, isParkingAvailable: isAvailable },
              }));
            }}
          />
        )}

        {currentStep === 4 && (
          <Step4Method
            formData={formData}
            partners={partners}
            onMethodChange={(value: "AUCTION" | "DIRECT") => setFormData(prev => ({ ...prev, requestMethod: value }))}
            onOpenCompanyModal={() => setShowCompanyModal(true)}
            onRemoveCompany={(companyId) => {
              const newVendorIds = formData.designatedVendorIds.filter((id: string) => id !== companyId);
              setFormData(prev => ({ ...prev, designatedVendorIds: newVendorIds }));
            }}
          />
        )}

        {currentStep === 5 && (
          <Step5Contact
            formData={formData}
            onInputChange={handleInputChange}
            onPhoneChange={handlePhoneChange}
            onEmailDomainChange={(value: string) => setFormData(prev => ({ ...prev, emailDomain: value }))}
          />
        )}

        {/* Navigation */}
        <RequestNavigation
          currentStep={currentStep}
          totalSteps={STEPS.length}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />
      </main>

      {/* Modals */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleSubmit}
        formData={formData}
        partners={partners}
        MOCK_3D_LAYOUTS={isAuthenticated ? userLayouts : MOCK_3D_LAYOUTS}
      />

      <LayoutSelectModal
        isOpen={show3DLayoutModal}
        onClose={() => setShow3DLayoutModal(false)}
        layouts={isAuthenticated ? userLayouts : MOCK_3D_LAYOUTS}
        selectedLayoutId={formData.layoutId}
        onSelectLayout={(layoutId) => setFormData(prev => ({ ...prev, layoutId }))}
        searchQuery={layoutSearchQuery}
        onSearchChange={setLayoutSearchQuery}
        onClearSelection={() => {
          setFormData(prev => ({ ...prev, layoutId: "" }));
          setShow3DLayoutModal(false);
          setLayoutSearchQuery('');
        }}
      />

      <CompanySelectModal
        isOpen={showCompanyModal}
        onClose={() => setShowCompanyModal(false)}
        partners={partners}
        selectedVendorIds={formData.designatedVendorIds || []}
        onToggleCompany={(companyId) => {
          const newVendorIds = formData.designatedVendorIds?.includes(companyId)
            ? formData.designatedVendorIds.filter((id: string) => id !== companyId)
            : [...(formData.designatedVendorIds || []), companyId];
          setFormData(prev => ({ ...prev, designatedVendorIds: newVendorIds }));
        }}
        searchQuery={companySearchQuery}
        onSearchChange={setCompanySearchQuery}
        onClearSelection={() => {
          setFormData(prev => ({ ...prev, designatedVendorIds: [] }));
          setShowCompanyModal(false);
          setCompanySearchQuery('');
        }}
      />

      {/* Login Alert Modal */}
      <SSoKModal
        isOpen={showLoginAlert}
        onClose={() => setShowLoginAlert(false)}
        title="로그인이 필요합니다"
      >
        <div className="space-y-6">
          <SSoKAlert>
            <p>견적 요청을 계속하려면 로그인이 필요합니다.</p>
            <p className="mt-2 text-sm text-muted">로그인 후 마이페이지에서 3D 배치를 선택하실 수 있습니다.</p>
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
              onClick={() => router.push('/login')}
            >
              로그인하기
            </SSoKButton>
          </div>
        </div>
      </SSoKModal>
    </div>
  );
}
