"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  submitEstimateRequest,
  analyzeLogistics,
} from "@/app/api/requestService";
import { getAllPartners } from "@/app/api/partnerService";
import { getLayouts } from "@/app/api/layoutService";
import { BuildingInfo, EstimateRequest } from "@/types/request";
import { Partner, LayoutResponse } from "@/types";
import { calculateLayoutVolume } from "@/utils/layoutUtils";

const USE_MOCK_DATA = false;

const initialBuildingState: BuildingInfo = {
  floor: 0,
  isElevatorAvailable: true,
  isParkingAvailable: true,
  requiredStairsWork: false,
};

// 폼 데이터 타입 정의 (EstimateRequest + 추가 UI 필드)
export interface RequestFormData
  extends Omit<EstimateRequest, "additionalRequests"> {
  // EstimateRequest에서 상속받되, additionalRequests는 UI용으로 override
  additionalRequests: string; // UI에서는 항상 string (빈 문자열 또는 입력값)

  // 추가 UI 전용 필드들
  fromAddressDetail: string;
  toAddressDetail: string;
  moveType: string;
  boxCount: string;
  name: string;
  phone: string;
  emailLocal: string;
  emailDomain: string;
  customEmailDomain: string;
  fromElevator: boolean;
  toElevator: boolean;
  hasLargeFurniture: boolean;
  needsPacking: boolean;
  preferredTime?: string; // 희망 시간 (선택사항)
  estimatedTrucks?: string; // 추가: 예상 트럭 정보

  // AI 분석 결과 필드 (Step5Contact 표시용)
  distanceKm?: number;
  classifiedTags?: string[];
  summarizedRequests?: string;
}

const initialFormData: RequestFormData = {
  requestMethod: "AUCTION" as "AUCTION" | "DIRECT",
  designatedVendorIds: [] as string[],
  layoutId: "",
  moveDate: "",
  fromAddress: "",
  toAddress: "",
  additionalRequests: "",
  volumeInfo: "",
  fromBuildingInfo: initialBuildingState,
  toBuildingInfo: initialBuildingState,
  fromAddressDetail: "",
  toAddressDetail: "",
  moveType: "studio",
  boxCount: "",
  name: "",
  phone: "",
  emailLocal: "",
  emailDomain: "naver.com",
  customEmailDomain: "",
  fromElevator: true,
  toElevator: true,
  hasLargeFurniture: false,
  needsPacking: false,
  preferredTime: "",
  estimatedTrucks: "",
  // Optional fields default to undefined
};

export interface RequestFormContextType {
  currentStep: number;
  formData: RequestFormData;
  partners: Partner[];
  userLayouts: LayoutResponse[];
  isLoadingPartners: boolean;
  isLoadingLayouts: boolean;
  isLoadingTrucks: boolean;
  isLoadingComplexity: boolean; // 추가
  isLoadingDistance: boolean; // 추가
  showLoginAlert: boolean;
  setCurrentStep: (step: number) => void;
  setFormData: React.Dispatch<React.SetStateAction<RequestFormData>>;
  handleInputChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  handleBuildingInfoChange: (
    field: "fromBuildingInfo" | "toBuildingInfo",
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  handleCheckboxChange: (name: keyof RequestFormData, checked: boolean) => void;
  handleBuildingCheckboxChange: (
    field: "fromBuildingInfo" | "toBuildingInfo",
    name: keyof BuildingInfo,
    checked: boolean
  ) => void;
  handlePhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleNext: () => void;
  handlePrevious: () => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  setShowLoginAlert: (show: boolean) => void;
  validateStep: (step: number) => boolean;
}

const RequestFormContext = createContext<RequestFormContextType | undefined>(
  undefined
);

export const useRequestForm = () => {
  const context = useContext(RequestFormContext);
  if (!context) {
    throw new Error("useRequestForm must be used within a RequestFormProvider");
  }
  return context;
};

export const RequestFormProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, user, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(!USE_MOCK_DATA);
  const [userLayouts, setUserLayouts] = useState<LayoutResponse[]>([]);
  const [isLoadingLayouts, setIsLoadingLayouts] = useState(false);
  const [isLoadingTrucks, setIsLoadingTrucks] = useState(false);
  const [isLoadingComplexity, setIsLoadingComplexity] = useState(false); // 추가
  const [isLoadingDistance, setIsLoadingDistance] = useState(false); // 추가
  const [formData, setFormData] = useState(initialFormData);

  // [추가됨] URL 파라미터에서 초기 상태 설정
  useEffect(() => {
    if (!searchParams) return; // [추가됨] null 체크

    const stepParam = searchParams.get('step');
    const layoutIdParam = searchParams.get('layoutId');

    // 스탭 설정
    if (stepParam) {
      const step = parseInt(stepParam, 10);
      if (step >= 1 && step <= 5) {
        setCurrentStep(step);
      }
    }

    // layoutId 설정
    if (layoutIdParam) {
      setFormData((prev) => ({ ...prev, layoutId: layoutIdParam }));
    }
  }, [searchParams]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBuildingInfoChange = (
    field: "fromBuildingInfo" | "toBuildingInfo",
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [field]: { ...prev[field], [name]: value },
    }));
  };

  const handleCheckboxChange = (
    name: keyof RequestFormData,
    checked: boolean
  ) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleBuildingCheckboxChange = (
    field: "fromBuildingInfo" | "toBuildingInfo",
    name: keyof BuildingInfo,
    checked: boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: { ...prev[field], [name]: checked },
    }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    let formattedValue = "";
    if (value.length <= 3) formattedValue = value;
    else if (value.length <= 7)
      formattedValue = `${value.slice(0, 3)}-${value.slice(3)}`;
    else if (value.length <= 11)
      formattedValue = `${value.slice(0, 3)}-${value.slice(3, 7)}-${value.slice(
        7
      )}`;
    else
      formattedValue = `${value.slice(0, 3)}-${value.slice(3, 7)}-${value.slice(
        7,
        11
      )}`;
    setFormData((prev) => ({ ...prev, phone: formattedValue }));
  };

  useEffect(() => {
    if (!USE_MOCK_DATA) {
      const fetchPartners = async () => {
        try {
          setIsLoadingPartners(true);
          const partnerList = await getAllPartners();
          setPartners(partnerList || []);
        } catch (error: any) {
          if (error?.response?.status !== 401) {
            console.error("❌ Failed to load partners:", error);
          }
          setPartners([]);
        } finally {
          setIsLoadingPartners(false);
        }
      };
      fetchPartners();
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      const fetchUserLayouts = async () => {
        try {
          setIsLoadingLayouts(true);
          const layouts = await getLayouts();
          setUserLayouts(layouts);
        } catch (error: any) {
          console.error("❌ Failed to load 3D layouts:", error);
          setUserLayouts([]);
        } finally {
          setIsLoadingLayouts(false);
        }
      };
      fetchUserLayouts();
    }
  }, [isAuthenticated, isLoading, currentStep, searchParams]);

  // 🚀 FastAPI 물량 분석: layoutId가 변경될 때마다 자동 호출
  useEffect(() => {
    const analyzeLayoutVolume = async () => {
      if (!formData.layoutId || !isAuthenticated) {
        // layoutId가 없거나 로그인하지 않은 경우 초기화
        setFormData((prev) => ({
          ...prev,
          estimatedTrucks: "",
          totalVolume: 0,
        }));
        return;
      }

      const selectedLayout = userLayouts.find(
        (l) => l.id === formData.layoutId
      );
      if (!selectedLayout || !selectedLayout.layoutData) {
        console.log("⚠️ Layout data not found for analysis");
        return;
      }

      try {
        setIsLoadingTrucks(true);
        console.log("🚀 [FastAPI] 물량 분석 시작:", formData.layoutId);

        // layoutData를 JSON 객체로 파싱
        const layoutDataObj = JSON.parse(selectedLayout.layoutData);

        // 🚨🚨🚨 최종 수정: 가구 크기 (cm)를 미터(m)로 안전하게 변환 및 중복 데이터 제거 🚨🚨🚨
        const extractAndNormalizeItems = (data: any) => {
          // 1. 데이터 소스 우선순위 결정 (중복 방지)
          // Step1Layout.tsx와 동일한 로직으로 하나의 소스만 선택
          let items: any[] = [];
          if (Array.isArray(data)) {
            items = data;
          } else {
            // 여러 경로 중 데이터가 존재하는 첫 번째 경로만 선택 (OR 연산자 활용)
            items =
              data.store?.furniture ||
              data.furniture ||
              data.placedItems ||
              data.items ||
              data.objects ||
              [];
          }

          // 2. 아이템 변환 (단위 정규화) AND Filter (only take)
          return items.map((item: any) => {
            let newItem = { ...item }; // 사본 생성

            // dims 또는 dimensions 배열이 있는 경우 우선 처리
            let dimsArray = newItem.dims || newItem.dimensions;

            if (
              dimsArray &&
              Array.isArray(dimsArray) &&
              dimsArray.length === 3
            ) {
              // Helper to normalize units to meters
              const normalizeToMeters = (val: number) => {
                if (val > 500) return val / 1000; // Assume mm
                if (val >= 10) return val / 100;  // Assume cm
                return val; // Assume m
              };

              const convertedDims = dimsArray.map((dim: any) =>
                typeof dim === "number" ? normalizeToMeters(dim) : dim
              );
              newItem.dims = convertedDims;
              newItem.dimensions = convertedDims;
            } else if (
              // 개별 width/depth/height 속성 처리
              typeof newItem.width === "number" &&
              typeof newItem.depth === "number" &&
              typeof newItem.height === "number"
            ) {
              // Helper to normalize units to meters
              const normalizeToMeters = (val: number) => {
                if (val > 500) return val / 1000; // Assume mm (e.g. 2000 => 2.0m)
                if (val >= 10) return val / 100;  // Assume cm (e.g. 200 => 2.0m)
                return val; // Assume m
              };

              newItem.width = normalizeToMeters(newItem.width);
              newItem.depth = normalizeToMeters(newItem.depth);
              newItem.height = normalizeToMeters(newItem.height);
              // Backend ai_service.py only looks for 'dims' or 'dimensions' array.
              // We must synthesize it from individual properties.
              newItem.dimensions = [newItem.width, newItem.height, newItem.depth];
            }
            return newItem;
          }).filter((item: any) => {
            // 3. Status Filtering: Exclude disposed or new items
            // Logic must match layoutUtils.ts
            const isDisposed =
              item.status === "disposed" ||
              item.status === "dispose" ||
              item.disposed === true ||
              item.isDisposed === true;

            const isNew =
              item.status === "new" ||
              item.isNew === true; // Assuming 'new' status means 'do not move'

            // We only want items that are NOT disposed and NOT new (unless new implies moving?)
            // User said: "new furniture (excluded from moving)"
            return !isDisposed && !isNew;
          });
        };

        // 변환된 데이터 생성 (배열 형태)
        const processedItems = extractAndNormalizeItems(layoutDataObj);

        // 박스 부피 계산
        const boxCount = formData.boxCount
          ? Math.abs(parseInt(formData.boxCount))
          : 0;
        const boxVolume = isNaN(boxCount) ? 0 : boxCount * 0.1;

        // 🚀 수정: LogisticsAnalysisRequest 형식에 맞게 요청 데이터 구성
        // Backend DTO expects a wrapper object if it's looking for specific keys, 
        // or we just send { items: [...] } so the backend 'traverse' finds them easily.
        // processedItems is always an array of normalized items.
        const safeLayoutData = { items: processedItems };

        const requestPayload = {
          layoutId: formData.layoutId,
          rawLayoutData: safeLayoutData,
          additionalVolume: boxVolume,
        };

        // 🌟🌟🌟 이 로그를 통해 requestPayload의 모든 값이 유효한지 확인하세요. 🌟🌟🌟
        console.log(
          "📦 [Final Request Payload]:",
          JSON.stringify(requestPayload, null, 2)
        );

        // Spring Boot -> FastAPI 호출
        const result = await analyzeLogistics(requestPayload);

        // 결과 저장 (FastAPI가 이미 additionalVolume을 포함한 totalVolume을 반환함)
        setFormData((prev) => ({
          ...prev,
          estimatedTrucks: result.estimatedTrucks,
          totalVolume: result.totalVolume, // 박스 부피 이미 포함됨
        }));
      } catch (error: any) {
        console.error("❌ [FastAPI] 물량 분석 실패:", error);
        // 실패 시 프론트엔드 계산으로 폴백
        const selectedLayout = userLayouts.find(
          (l) => l.id === formData.layoutId
        );
        let furnitureVolume = 0;
        if (selectedLayout && selectedLayout.layoutData) {
          // 단위 변환 로직이 폴백 계산에도 적용되어야 함. 하지만 calculateLayoutVolume이 원본 JSON을 받으므로...
          // 임시로 원본 데이터 기반으로 계산합니다. (실제 운영 환경에서는 서버 응답을 기다려야 함)
          furnitureVolume = calculateLayoutVolume(selectedLayout.layoutData);
        }

        const boxCount = formData.boxCount
          ? Math.abs(parseInt(formData.boxCount))
          : 0;
        const boxVolume = isNaN(boxCount) ? 0 : boxCount * 0.1;
        const totalVol = furnitureVolume + boxVolume;

        let truckEstimate = "";
        if (totalVol <= 0) truckEstimate = "짐 없음";
        else if (totalVol <= 1.0) truckEstimate = "소형 용달 1대";
        else if (totalVol <= 6.0) truckEstimate = "1톤 트럭 1대";
        else if (totalVol <= 15.0) truckEstimate = "2.5톤 트럭 1대";
        else if (totalVol <= 30.0) truckEstimate = "5톤 트럭 1대";
        else truckEstimate = `5톤 트럭 ${Math.ceil(totalVol / 30)}대`;

        setFormData((prev) => ({
          ...prev,
          estimatedTrucks: truckEstimate,
          totalVolume: totalVol,
        }));
      } finally {
        setIsLoadingTrucks(false);
      }
    };

    analyzeLayoutVolume();
  }, [formData.layoutId, formData.boxCount, userLayouts, isAuthenticated]);

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (
          isAuthenticated &&
          (!formData.layoutId || !formData.layoutId.trim())
        ) {
          alert("로그인 상태에서는 3D 배치 선택이 필수입니다.");
          return false;
        }
        return true;
      case 2:
        if (
          !formData.fromAddress.trim() ||
          !formData.toAddress.trim() ||
          !formData.moveDate
        ) {
          alert("출발지, 도착지, 이사 날짜를 모두 입력해주세요.");
          return false;
        }
        const selectedDate = new Date(formData.moveDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) {
          alert("과거 날짜는 선택할 수 없습니다.");
          return false;
        }
        // 상세 주소와 층수는 선택사항으로 변경 (검증 제거)
        return true;
      case 4:
        if (
          formData.requestMethod === "DIRECT" &&
          (!formData.designatedVendorIds ||
            formData.designatedVendorIds.length === 0)
        ) {
          alert("직접 선택 방식은 최소 1개 이상의 업체를 선택해야 합니다.");
          return false;
        }
        return true;
      case 5:
        if (
          !formData.name.trim() ||
          !formData.phone.trim() ||
          !formData.emailLocal.trim()
        ) {
          alert("이름, 전화번호, 이메일을 모두 입력해주세요.");
          return false;
        }
        const phoneDigits = formData.phone.replace(/\D/g, "");
        if (phoneDigits.length < 10) {
          alert("올바른 전화번호를 입력해주세요.");
          return false;
        }
        if (
          formData.emailDomain === "custom" &&
          !formData.customEmailDomain.trim()
        ) {
          alert("이메일 도메인을 직접 입력해주세요.");
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep === 1 && !isAuthenticated) {
      setShowLoginAlert(true);
      return;
    }
    if (validateStep(currentStep)) {
      if (currentStep < 5) {
        // Assuming 5 steps total
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        // Logic to open confirmation modal will be handled in the page
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Final validation across all steps can be added here

    // volumeInfo에 박스 수량 포함
    let volumeInfoWithBoxCount = formData.volumeInfo;
    if (formData.boxCount) {
      volumeInfoWithBoxCount = volumeInfoWithBoxCount
        ? `${volumeInfoWithBoxCount}, ${formData.boxCount}박스`
        : `${formData.boxCount}박스`;
    }
    // 예상 트럭 정보 계산 (프론트엔드 계산)
    let estimatedTrucksStr = "";

    // 레이아웃이 없는 경우, 박스 수량만으로 추정
    if (!formData.layoutId && formData.boxCount) {
      const boxCountNum = Math.abs(parseInt(formData.boxCount));
      const boxVolume = isNaN(boxCountNum) ? 0 : boxCountNum * 0.1; // 0.1 CBM per box
      const totalWeight = boxVolume; // Only boxes

      if (totalWeight <= 0) estimatedTrucksStr = "짐 없음";
      else if (totalWeight <= 1.0)
        estimatedTrucksStr = "소형 용달 1대"; // ~10 boxes
      else if (totalWeight <= 6.0)
        estimatedTrucksStr = "1톤 트럭 1대"; // ~60 boxes
      else if (totalWeight <= 15.0)
        estimatedTrucksStr = "2.5톤 트럭 1대"; // ~150 boxes
      else if (totalWeight <= 30.0)
        estimatedTrucksStr = "5톤 트럭 1대"; // ~300 boxes
      else
        estimatedTrucksStr = `5톤 트럭 ${(totalWeight / 30).toFixed(0)}대 이상`;
    }

    // 🚀 수정: 상세 주소는 별도로 additionalRequests에 포함하여 지오코딩 실패 방지
    const addressDetails = `[출발지 상세] ${formData.fromAddressDetail} [도착지 상세] ${formData.toAddressDetail}`;
    const finalAdditionalRequests = formData.additionalRequests
      ? `${addressDetails}\n\n${formData.additionalRequests}`
      : addressDetails;

    // 박스 부피 계산 (음수 방지)
    const boxCountNum = formData.boxCount
      ? Math.abs(parseInt(formData.boxCount))
      : 0;
    const boxVol = isNaN(boxCountNum) ? 0 : boxCountNum * 0.1;
    let finalTotalVolume = boxVol; // 박스 부피로 초기화

    // 레이아웃이 선택된 경우, 레이아웃의 totalWeight (가구 부피)를 추가
    let furnitureVolume = 0;
    if (formData.layoutId) {
      const selectedLayout = userLayouts.find(
        (layout) => layout.id === formData.layoutId
      );
      if (selectedLayout && selectedLayout.layoutData) {
        // [수정] shared logic을 사용하여 실제 furnitureVolume 계산
        furnitureVolume = calculateLayoutVolume(selectedLayout.layoutData);
        finalTotalVolume += furnitureVolume;
      }
    }

    console.log("💰 Volume Calculation:", {
      boxCount: formData.boxCount,
      boxCountNum,
      boxVol,
      furnitureVolume,
      finalTotalVolume,
      layoutId: formData.layoutId,
    });

    const requestData: EstimateRequest = {
      requestMethod: formData.requestMethod,
      designatedVendorIds: formData.designatedVendorIds,
      layoutId: formData.layoutId || "",
      moveDate: formData.moveDate,
      fromAddress: formData.fromAddress, // 🚀 수정: 지오코딩을 위해 기본 주소만 전달
      toAddress: formData.toAddress, // 🚀 수정: 지오코딩을 위해 기본 주소만 전달
      moveType: formData.moveType,
      additionalRequests: finalAdditionalRequests, // 🚀 수정: 상세 주소 포함
      volumeInfo: volumeInfoWithBoxCount,
      fromBuildingInfo: {
        ...formData.fromBuildingInfo,
        floor: Number(formData.fromBuildingInfo.floor),
      },
      toBuildingInfo: {
        ...formData.toBuildingInfo,
        floor: Number(formData.toBuildingInfo.floor),
      },
      estimatedTrucks: estimatedTrucksStr || undefined,
      totalVolume: finalTotalVolume, // 🚀 수정: 안전한 값 전달
    };

    try {
      const response = await submitEstimateRequest(requestData);
      console.log("submitEstimateRequest API 응답:", response); // 응답 전체 로그 출력
      if (response && response.id) {
        // estimatedTrucks가 응답에 포함되어 있다면 저장
        if (response.estimatedTrucks) {
          setFormData((prev) => ({
            ...prev,
            estimatedTrucks: response.estimatedTrucks,
          }));
        }
        alert("✔️ 견적 요청이 성공적으로 접수되었습니다.");
        router.push("/userMyPage");
      } else {
        throw new Error("API 응답에서 견적 ID를 찾을 수 없습니다.");
      }
    } catch (error) {
      console.error("견적 요청 제출 실패:", error);
      alert("견적 요청 제출에 실패했습니다. 콘솔을 확인해주세요.");
    }
  };

  const value = {
    currentStep,
    formData,
    partners,
    userLayouts,
    isLoadingPartners,
    isLoadingLayouts,
    isLoadingTrucks,
    isLoadingComplexity, // 추가
    isLoadingDistance, // 추가
    showLoginAlert,
    setCurrentStep,
    setFormData,
    handleInputChange,
    handleBuildingInfoChange,
    handleCheckboxChange,
    handleBuildingCheckboxChange,
    handlePhoneChange,
    handleNext,
    handlePrevious,
    handleSubmit,
    setShowLoginAlert,
    validateStep,
  };

  return (
    <RequestFormContext.Provider value={value}>
      {children}
    </RequestFormContext.Provider>
  );
};
