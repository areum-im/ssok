"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  submitEstimateRequest,
  analyzeLogistics,
  analyzeRequestComplexity,
} from "@/app/api/requestService";
import { getDistance } from "@/app/api/kakaomapService";
import { getAllPartners } from "@/app/api/partnerService";
import { getLayouts } from "@/app/api/layoutService";
import { BuildingInfo, EstimateRequest } from "@/types/request";
import { Partner, LayoutResponse } from "@/types";

const USE_MOCK_DATA = false;

const initialBuildingState: BuildingInfo = {
  floor: 0,
  isElevatorAvailable: true,
  buildingType: "아파트",
  isParkingAvailable: true,
  requiredStairsWork: false,
};

// 폼 데이터 타입 정의 (EstimateRequest + 추가 UI 필드)
export interface RequestFormData extends Omit<EstimateRequest, 'additionalRequests' | 'distanceKm'> { // distanceKm도 UI용으로 override
  // EstimateRequest에서 상속받되, additionalRequests는 UI용으로 override
  additionalRequests: string; // UI에서는 항상 string (빈 문자열 또는 입력값)
  distanceKm: number | null; // 이사 거리 (AI 분석 및 견적에 활용)

  // AI 분석 결과 필드 (FastAPI 연동)
  estimatedTrucks: string; // 짐 부피 분석 후 예상 트럭 조합 (예: "5톤 1대, 1톤 1대")
  classifiedTags: string[]; // 이사 난이도 태그 (예: ["계단작업", "고가품주의"])
  summarizedRequests: string; // 이사 요청사항 요약 (50자 이내)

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
  hasParking: boolean;
  hasLargeFurniture: boolean;
  needsPacking: boolean;
  preferredTime?: string; // 희망 시간 (선택사항)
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
  distanceKm: null, // 초기값 설정
  estimatedTrucks: "", // 초기값 설정
  classifiedTags: [], // 초기값 설정
  summarizedRequests: "", // 초기값 설정
  fromBuildingInfo: initialBuildingState,
  toBuildingInfo: initialBuildingState,
  fromAddressDetail: "",
  toAddressDetail: "",
  moveType: "studio",
  boxCount: "20",
  name: "",
  phone: "",
  emailLocal: "",
  emailDomain: "naver.com",
  customEmailDomain: "",
  fromElevator: true,
  toElevator: true,
  hasParking: true,
  hasLargeFurniture: false,
  needsPacking: false,
  preferredTime: "",
};

export interface RequestFormContextType {
  currentStep: number;
  formData: RequestFormData;
  partners: Partner[];
  userLayouts: LayoutResponse[];
  isLoadingPartners: boolean;
  isLoadingLayouts: boolean;
  isLoadingTrucks: boolean; // 짐 부피 분석 로딩 상태
  isLoadingComplexity: boolean; // 난이도 분석 로딩 상태
  isLoadingDistance: boolean; // 거리 계산 로딩 상태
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
  handleCheckboxChange: (
    name: keyof RequestFormData,
    checked: boolean
  ) => void;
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
  fetchEstimatedTrucks: () => Promise<void>; // 짐 부피 분석 호출 함수
  fetchRequestComplexity: () => Promise<void>; // 난이도 분석 호출 함수
  fetchDistance: () => Promise<void>; // 거리 계산 호출 함수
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
  const { isAuthenticated, user, isLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoadingPartners, setIsLoadingPartners] = useState(!USE_MOCK_DATA);
  const [userLayouts, setUserLayouts] = useState<LayoutResponse[]>([]);
  const [isLoadingLayouts, setIsLoadingLayouts] = useState(false);
  const [formData, setFormData] = useState(initialFormData);

  // AI 관련 상태 및 로딩
  const [isLoadingTrucks, setIsLoadingTrucks] = useState(false);
  const [isLoadingComplexity, setIsLoadingComplexity] = useState(false);
  const [isLoadingDistance, setIsLoadingDistance] = useState(false);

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

  // AI 관련 API 호출 함수들
  const fetchEstimatedTrucks = async () => {
    if (!formData.layoutId) {
      setFormData(prev => ({ ...prev, estimatedTrucks: "" }));
      return;
    }
    const selectedLayout = userLayouts.find(layout => layout.id === formData.layoutId);
    if (!selectedLayout || !selectedLayout.layoutData) {
      setFormData(prev => ({ ...prev, estimatedTrucks: "" }));
      return;
    }

    setIsLoadingTrucks(true);
    try {
      // layoutData는 stringified JSON 형태이므로 다시 파싱해서 전달
      const rawLayoutData = JSON.parse(selectedLayout.layoutData);
      const result = await analyzeLogistics(rawLayoutData);
      setFormData(prev => ({ ...prev, estimatedTrucks: result.estimatedTrucks }));
    } catch (error) {
      console.error("🚚 짐 부피 분석 실패:", error);
      setFormData(prev => ({ ...prev, estimatedTrucks: "분석 실패" }));
    } finally {
      setIsLoadingTrucks(false);
    }
  };

  const fetchRequestComplexity = async () => {
    // 필요한 데이터가 모두 채워져야 분석 요청
    if (!formData.additionalRequests && !formData.volumeInfo && !formData.fromBuildingInfo.buildingType && !formData.toBuildingInfo.buildingType) {
        setFormData(prev => ({ ...prev, classifiedTags: [], summarizedRequests: "" }));
        return;
    }

    setIsLoadingComplexity(true);
    try {
      const requestData = {
        additionalRequests: formData.additionalRequests,
        volumeInfo: formData.volumeInfo,
        fromBuildingInfo: {
            buildingType: formData.fromBuildingInfo.buildingType,
            floor: Number(formData.fromBuildingInfo.floor),
            elevatorAvailable: formData.fromBuildingInfo.isElevatorAvailable, // Frontend uses isElevatorAvailable
            parkingAccess: formData.fromBuildingInfo.isParkingAvailable, // Frontend uses isParkingAvailable
        },
        toBuildingInfo: {
            buildingType: formData.toBuildingInfo.buildingType,
            floor: Number(formData.toBuildingInfo.floor),
            elevatorAvailable: formData.toBuildingInfo.isElevatorAvailable, // Frontend uses isElevatorAvailable
            parkingAccess: formData.toBuildingInfo.isParkingAvailable, // Frontend uses isParkingAvailable
        },
      };
      const result = await analyzeRequestComplexity(requestData);
      setFormData(prev => ({ ...prev, classifiedTags: result.classifiedTags, summarizedRequests: result.summarizedRequests }));
    } catch (error) {
      console.error("🏷️ 난이도 분석 실패:", error);
      setFormData(prev => ({ ...prev, classifiedTags: ["분석 실패"], summarizedRequests: "난이도 분석에 실패했습니다." }));
    } finally {
      setIsLoadingComplexity(false);
    }
  };

  const fetchDistance = async () => {
    if (!formData.fromAddress || !formData.toAddress) {
      setFormData(prev => ({ ...prev, distanceKm: null }));
      return;
    }

    setIsLoadingDistance(true);
    try {
      const result = await getDistance(formData.fromAddress, formData.toAddress);
      setFormData(prev => ({ ...prev, distanceKm: result }));
    } catch (error) {
      console.error("🗺️ 거리 계산 실패:", error);
      setFormData(prev => ({ ...prev, distanceKm: null }));
    } finally {
      setIsLoadingDistance(false);
    }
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
  }, [isAuthenticated, isLoading]);

  // useEffect for fetchEstimatedTrucks
  useEffect(() => {
    if (formData.layoutId && userLayouts.length > 0) {
      // layoutId가 있고, userLayouts가 로드된 후에만 호출
      // userLayouts가 비동기로 로드되기 때문에 의존성 배열에 추가
      fetchEstimatedTrucks();
    } else if (!formData.layoutId) {
        setFormData(prev => ({ ...prev, estimatedTrucks: "" })); // layoutId가 없으면 초기화
    }
  }, [formData.layoutId, userLayouts]); // eslint-disable-line react-hooks/exhaustive-deps

  // useEffect for fetchRequestComplexity
  useEffect(() => {
    // fromBuildingInfo, toBuildingInfo 객체 자체가 변경될 때 트리거되도록 의존성 배열 구성
    // JSON.stringify를 사용하여 객체의 내용 변경을 감지 (비효율적일 수 있으나 간단한 방법)
    const buildingInfoDeps = JSON.stringify({
      from: formData.fromBuildingInfo,
      to: formData.toBuildingInfo,
    });
    fetchRequestComplexity();
  }, [formData.additionalRequests, formData.volumeInfo, formData.fromBuildingInfo.floor, formData.fromBuildingInfo.buildingType, formData.fromBuildingInfo.isElevatorAvailable, formData.fromBuildingInfo.isParkingAvailable, formData.toBuildingInfo.floor, formData.toBuildingInfo.buildingType, formData.toBuildingInfo.isElevatorAvailable, formData.toBuildingInfo.isParkingAvailable]); // eslint-disable-line react-hooks/exhaustive-deps

  // useEffect for fetchDistance
  useEffect(() => {
    fetchDistance();
  }, [formData.fromAddress, formData.toAddress]); // eslint-disable-line react-hooks/exhaustive-deps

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
          (!formData.designatedVendorIds || formData.designatedVendorIds.length === 0)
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
    const volumeInfoWithBoxCount = formData.boxCount
      ? `${formData.volumeInfo}, ${formData.boxCount}박스`
      : formData.volumeInfo;

    const requestData: EstimateRequest = {
      requestMethod: formData.requestMethod,
      designatedVendorIds: formData.designatedVendorIds,
      layoutId: formData.layoutId || "",
      moveDate: formData.moveDate,
      fromAddress: `${formData.fromAddress} ${formData.fromAddressDetail}`,
      toAddress: `${formData.toAddress} ${formData.toAddressDetail}`,
      additionalRequests: formData.additionalRequests,
      volumeInfo: volumeInfoWithBoxCount,
      distanceKm: formData.distanceKm, // distanceKm 추가
      fromBuildingInfo: {
        floor: Number(formData.fromBuildingInfo.floor),
        buildingType: formData.fromBuildingInfo.buildingType,
        elevatorAvailable: formData.fromBuildingInfo.isElevatorAvailable, // 필드명 매핑
        parkingAccess: formData.fromBuildingInfo.isParkingAvailable, // 필드명 매핑
      },
      toBuildingInfo: {
        floor: Number(formData.toBuildingInfo.floor),
        buildingType: formData.toBuildingInfo.buildingType,
        elevatorAvailable: formData.toBuildingInfo.isElevatorAvailable, // 필드명 매핑
        parkingAccess: formData.toBuildingInfo.isParkingAvailable, // 필드명 매핑
      },
    };

    try {
      const response = await submitEstimateRequest(requestData);
      if (response && response.id) {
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
    isLoadingComplexity,
    isLoadingDistance,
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
    fetchEstimatedTrucks,
    fetchRequestComplexity,
    fetchDistance,
  };

  return (
    <RequestFormContext.Provider value={value}>
      {children}
    </RequestFormContext.Provider>
  );
};
