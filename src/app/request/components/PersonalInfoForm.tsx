'use client';
import React, { useState, ChangeEvent, FormEvent } from 'react';

// =======================================================
// 1. TypeScript 인터페이스 정의
// =======================================================

interface BuildingInfoState {
    floor: number;
    isElevatorAvailable: boolean;
    buildingType: string;
    isParkingAvailable: boolean;
    requiredStairsWork: boolean;
}

interface EstimateRequestFormData {
    layoutId: string; // 3D 배치도 ID (선택)
    moveDate: string; // 이사 희망 날짜 (필수)
    fromAddress: string; // 출발지 주소 (필수)
    toAddress: string; // 도착지 주소 (필수)
    additionalRequests: string; // 기타 요청사항 (선택)
    volumeInfo: string; // 짐량 정보 (필수)
    fromBuildingInfo: BuildingInfoState; // 출발지 건물 정보
    toBuildingInfo: BuildingInfoState; // 도착지 건물 정보
}

// 건물 유형 옵션
const BUILDING_TYPES: string[] = ['아파트', '빌라/연립', '단독주택', '오피스텔', '기타'];

const STEP_TITLES = [
    { num: 1, title: "이사 개요" },
    { num: 2, title: "주소 및 건물 상세" },
    { num: 3, "title": "최종 확인" },
];

// =======================================================
// 2. 재사용 가능한 Form Elements
// =======================================================

// 범용 Input 그룹 컴포넌트
interface FormGroupProps {
    label: string;
    type?: string;
    name: string;
    value: string | number;
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    placeholder?: string;
    required?: boolean;
    min?: string;
}

const FormGroup: React.FC<FormGroupProps> = ({ label, type = 'text', name, value, onChange, placeholder, required = false, min = undefined }) => (
    <div className="flex flex-col">
        <label htmlFor={name} className="text-sm font-medium text-gray-300 mb-1">
            {label} {required && <span className="text-red-400">*</span>}
        </label>
        {type === 'textarea' ? (
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                rows={5}
                placeholder={placeholder}
                required={required}
                className="p-3 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition duration-150"
            />
        ) : (
            <input
                id={name}
                type={type}
                name={name}
                value={value}
                onChange={onChange as (e: ChangeEvent<HTMLInputElement>) => void}
                placeholder={placeholder}
                required={required}
                min={min}
                className="p-3 border border-gray-600 rounded-lg bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition duration-150"
            />
        )}
    </div>
);

// 체크박스 그룹 컴포넌트
interface CheckboxGroupProps {
    label: string;
    name: keyof BuildingInfoState;
    checked: boolean;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    warning?: string;
}

const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ label, name, checked, onChange, warning = "" }) => (
    <div className="flex flex-col p-3 bg-gray-800 rounded-lg border border-gray-700 shadow-sm">
        <div className="flex items-center justify-between">
            <label htmlFor={name as string} className="text-sm font-bold text-gray-300 cursor-pointer">{label}</label>
            <input
                id={name as string}
                type="checkbox"
                name={name as string}
                checked={checked}
                onChange={onChange}
                // Tailwind CSS에서 브라우저 기본 체크 스타일을 제거하고(appearance-none)
                // 체크 배경색을 오렌지(amber-500)로, V자 아이콘 색상을 흰색(text-white)으로 명확히 지정합니다.
                className="w-5 h-5 border-gray-600 rounded focus:ring-amber-500 transition duration-150 bg-gray-700
                            appearance-none checked:bg-amber-500 checked:border-amber-500 checked:text-white
                            checked:bg-[url('data:image/svg+xml;charset=utf-8,<svg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27none%27 stroke=%27%23ffffff%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27><path d=%27M6 10l3 3 5-5%27/></svg>')]
                            checked:bg-center checked:bg-contain"
            />
        </div>
        {warning && <p className="text-red-400 text-xs mt-1">{warning}</p>}
    </div>
);


// =======================================================
// 3. BuildingForm 컴포넌트 (Step 2에 사용)
// =======================================================

interface BuildingFormProps {
    title: string;
    info: BuildingInfoState;
    onChange: (updateFn: (prev: BuildingInfoState) => BuildingInfoState) => void;
}

const BuildingForm: React.FC<BuildingFormProps> = ({ title, info, onChange }) => {
    
    // BuildingInfo 필드 핸들러
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        
        onChange(prev => ({
            ...prev,
            [name]: type === 'checkbox'
                ? (e.target as HTMLInputElement).checked // 체크박스 처리
                : (name === 'floor' ? parseInt(value) || 0 : value), // 층수/문자열 처리
        }));
    };

    const isRequired = info.requiredStairsWork;
    const alertStyle = isRequired
        ? 'border-red-500 ring-red-200 bg-red-900 bg-opacity-20' // 빨간색 계열 경고
        : 'border-gray-700 ring-amber-200 bg-gray-800'; // 일반 배경
    
    return (
        <div className={`p-6 border-2 ${alertStyle} rounded-xl shadow-lg flex-1 min-w-[300px]`}>
            <h3 className="text-xl font-bold mb-4 text-amber-500 border-b border-gray-600 pb-2">{title} 건물 상세 정보</h3>
            <div className="space-y-4">
                {/* floor (층수) */}
                <FormGroup
                    label="층수 (필수)"
                    type="number"
                    name="floor"
                    value={info.floor}
                    onChange={handleChange as (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void}
                    min="1"
                    placeholder="예: 3"
                    required
                />
                
                {/* buildingType (건물 유형) */}
                <div className="flex flex-col">
                    <label htmlFor={`${title}-buildingType`} className="text-sm font-medium text-gray-300 mb-1">건물 유형 (필수)</label>
                    <select
                        id={`${title}-buildingType`}
                        name="buildingType"
                        value={info.buildingType}
                        onChange={handleChange}
                        className="p-3 border border-gray-600 rounded-lg bg-gray-700 text-white focus:ring-2 focus:ring-amber-500 transition duration-150"
                        required
                    >
                        {BUILDING_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                {/* isElevatorAvailable (엘리베이터 유무) */}
                <CheckboxGroup
                    label="엘리베이터 사용 가능"
                    name="isElevatorAvailable"
                    checked={info.isElevatorAvailable}
                    onChange={handleChange as (e: ChangeEvent<HTMLInputElement>) => void}
                />

                {/* isParkingAvailable (주차 가능 여부) */}
                <CheckboxGroup
                    label="이사 차량 주차 가능"
                    name="isParkingAvailable"
                    checked={info.isParkingAvailable}
                    onChange={handleChange as (e: ChangeEvent<HTMLInputElement>) => void}
                />

                {/* requiredStairsWork (계단/사다리차 작업 필요 여부) */}
                <CheckboxGroup
                    label="계단/사다리차 작업 필요"
                    name="requiredStairsWork"
                    checked={info.requiredStairsWork}
                    onChange={handleChange as (e: ChangeEvent<HTMLInputElement>) => void}
                    warning={isRequired ? "⚠️ 사다리차/계단 작업 시 추가 비용이 발생할 수 있습니다." : ""}
                />
            </div>
        </div>
    );
};


// =======================================================
// 4. Main App 컴포넌트
// =======================================================

const initialBuildingState: BuildingInfoState = {
    floor: 1,
    isElevatorAvailable: false,
    buildingType: BUILDING_TYPES[0],
    isParkingAvailable: false,
    requiredStairsWork: false,
};

export const App: React.FC = () => {
    // 폼 데이터 상태
    const [formData, setFormData] = useState<EstimateRequestFormData>({
        layoutId: '',
        moveDate: '',
        fromAddress: '',
        toAddress: '',
        additionalRequests: '',
        volumeInfo: '',
        fromBuildingInfo: initialBuildingState,
        toBuildingInfo: initialBuildingState,
    });
    
    // 폼 진행 상태 (1, 2, 3)
    const [currentStep, setCurrentStep] = useState(1);
    const [isEnteringId, setIsEnteringId] = useState(false);
    const [validationError, setValidationError] = useState('');

    // 일반 필드 변경 핸들러
    const handleGeneralChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
        setValidationError(''); // 입력 시 에러 메시지 초기화
    };

    // BuildingInfo 객체 변경 핸들러
    const handleBuildingInfoChange = (key: keyof Pick<EstimateRequestFormData, 'fromBuildingInfo' | 'toBuildingInfo'>) =>
        (updateFn: (prev: BuildingInfoState) => BuildingInfoState) => {
            setFormData(prev => ({
                ...prev,
                [key]: updateFn(prev[key]),
            }));
        };
        
    // 배치도 만들기 버튼 클릭 핸들러 (실제 이동 대신 console.log로 대체)
    const handleCreateLayoutClick = () => {
        console.log("✅ 3D 배치도 생성 페이지로 이동합니다. (실제 이동은 구현되지 않음)");
    };

    // 단계별 유효성 검사
    const validateStep = (step: number): boolean => {
        switch (step) {
            case 1:
                if (!formData.moveDate || !formData.volumeInfo) {
                    setValidationError('이사 희망 날짜와 짐량 정보는 필수 입력 항목입니다.');
                    return false;
                }
                break;
            case 2:
                if (!formData.fromAddress || !formData.toAddress) {
                    setValidationError('출발지와 도착지 주소는 필수 입력 항목입니다.');
                    return false;
                }
                // BuildingForm 내부에서 required 처리된 필드들은 여기서 별도 검증하지 않음.
                // floor는 initialBuildingState에서 1로 시작하므로 기본적으로 유효합니다.
                if (formData.fromBuildingInfo.floor <= 0 || formData.toBuildingInfo.floor <= 0) {
                     setValidationError('출발지/도착지 층수는 1 이상이어야 합니다.');
                     return false;
                }
                break;
            case 3:
                // 최종 확인 단계는 제출만 남음
                break;
            default:
                return true;
        }
        setValidationError('');
        return true;
    };

    // 다음 단계로 이동
    const handleNext = () => {
        if (validateStep(currentStep)) {
            setCurrentStep(prev => prev < 3 ? prev + 1 : prev);
        }
    };

    // 이전 단계로 이동
    const handlePrev = () => {
        setCurrentStep(prev => prev > 1 ? prev - 1 : prev);
        setValidationError('');
    };

    // 폼 제출 핸들러 (Step 3에서 실행)
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        
        // 최종 검증 (사실상 Step 1/2에서 이미 검증됨)
        if (!validateStep(1) || !validateStep(2)) { 
            console.error('제출 오류: 필수 입력 항목이 누락되었습니다.');
            setValidationError('제출 오류: 필수 입력 항목이 누락되었거나 유효하지 않습니다.'); // 사용자에게 표시
            return;
        }

        // 실제 서버 전송 로직 대신 콘솔 로그 출력
        console.log("견적 요청 데이터 (Form Data):", formData);
        // 사용자에게 제출 완료 피드백 (모달 또는 메시지 박스 사용 권장)
        // 여기서는 간단하게 콘솔에 출력 후 폼 초기화 시뮬레이션
        alert('✔️ 견적 요청이 성공적으로 제출되었습니다! 빠른 시일 내에 연락드리겠습니다.');
        
        // 폼 초기화 (선택 사항)
        setFormData({
            layoutId: '',
            moveDate: '',
            fromAddress: '',
            toAddress: '',
            additionalRequests: '',
            volumeInfo: '',
            fromBuildingInfo: initialBuildingState,
            toBuildingInfo: initialBuildingState,
        });
        setCurrentStep(1);
    };

    // Step Indicator Component (블랙 배경 + 앰버 프로그레스 바)
    const StepIndicator: React.FC = () => (
        <div className="flex justify-between items-center mb-10 relative">
            {/* Progress Bar Line */}
            <div className="absolute top-1/4 transform -translate-y-1/2 left-0 right-0 h-1 bg-gray-700 z-0 mx-8 hidden sm:block">
                 <div 
                    className="h-full bg-amber-600 transition-all duration-500 ease-in-out" 
                    style={{ width: `${((currentStep - 1) / (STEP_TITLES.length - 1)) * 100}%` }}
                ></div>
            </div>

            {STEP_TITLES.map(step => {
                const isActive = step.num === currentStep;
                const isCompleted = step.num < currentStep;

                return (
                    <React.Fragment key={step.num}>
                        <div className="flex flex-col items-center relative z-10 w-1/3 sm:w-auto">
                            <div className={`w-10 h-10 flex items-center justify-center rounded-full font-bold transition-colors duration-300 shadow-xl
                                ${isActive ? 'bg-amber-600 text-black ring-4 ring-amber-300' : isCompleted ? 'bg-amber-600 text-black' : 'bg-gray-700 text-gray-400'}`}>
                                {isCompleted ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                ) : (
                                    step.num
                                )}
                            </div>
                            <p className={`mt-2 text-sm text-center font-medium ${isActive ? 'text-amber-500' : 'text-gray-400'}`}>
                                {step.title}
                            </p>
                        </div>
                    </React.Fragment>
                );
            })}
        </div>
    );

    // =======================================================
    // 5. Step Rendering Functions
    // =======================================================
    
    // ---------------------- Step 1: 이사 개요 ----------------------
    const renderStep1 = () => (
        <section>
            <h2 className="text-2xl font-bold text-gray-200 mb-6 border-l-4 border-amber-600 pl-3">1. 이사 개요: 날짜 및 짐량</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* moveDate (이사 희망 날짜) */}
                <FormGroup
                    label="이사 희망 날짜"
                    type="date"
                    name="moveDate"
                    value={formData.moveDate}
                    onChange={handleGeneralChange}
                    required
                />
                
                {/* volumeInfo (짐량 정보) */}
                <FormGroup
                    label="이사 짐량 정보"
                    name="volumeInfo"
                    value={formData.volumeInfo}
                    onChange={handleGeneralChange}
                    placeholder="예: 5톤 포장이사, 가구 15개/박스 50개 (필수 입력)"
                    required
                />

                {/* layoutId (3D 배치도 ID - 조건부 렌더링) */}
                <div className="md:col-span-2">
                    {(formData.layoutId || isEnteringId) ? (
                        <div className="space-y-3 p-4 bg-gray-800 border border-gray-700 rounded-lg">
                            <FormGroup
                                label="3D 배치도 ID (선택 사항)"
                                name="layoutId"
                                value={formData.layoutId}
                                onChange={handleGeneralChange}
                                placeholder="연동된 3D 배치도 ID를 입력하세요 (선택)"
                                required={false}
                            />
                            {formData.layoutId && (
                                <div className="text-sm font-medium text-amber-400 flex items-center">
                                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    현재 <span className='font-mono px-1 text-amber-200'>{formData.layoutId}</span> 배치도가 연동되었습니다.
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    setFormData(prev => ({...prev, layoutId: ''}));
                                    setIsEnteringId(false);
                                }}
                                className="text-xs text-red-400 hover:text-red-300 transition duration-150"
                            >
                                ID 입력 취소 / 다른 배치도 선택
                            </button>
                        </div>
                    ) : (
                        <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                            <p className="text-sm text-gray-300 font-medium">
                                <span className="font-bold text-amber-500">3D 배치도</span>를 생성하고 ID를 연동하여 정확도를 높이세요.
                            </p>
                            <div className="flex space-x-2">
                                <button
                                    type="button"
                                    onClick={handleCreateLayoutClick}
                                    className="px-4 py-2 bg-amber-600 text-black text-sm font-semibold rounded-lg shadow hover:bg-amber-700 transition duration-150"
                                >
                                    🚀 배치도 만들기
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsEnteringId(true)}
                                    className="px-4 py-2 bg-gray-700 border border-gray-600 text-white text-sm font-semibold rounded-lg shadow hover:bg-gray-500 transition duration-150"
                                >
                                    ID 직접 입력
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );

    // ---------------------- Step 2: 주소 및 건물 상세 ----------------------
    const renderStep2 = () => (
        <section className="space-y-10">
            <h2 className="text-2xl font-bold text-gray-200 border-l-4 border-amber-600 pl-3">2. 주소 및 건물 상세</h2>
            
            {/* 2-1. 주소 정보 */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-200 border-b border-gray-700 pb-2">이사 주소 입력</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* fromAddress (출발지 주소) */}
                    <FormGroup
                        label="출발지 주소"
                        name="fromAddress"
                        value={formData.fromAddress}
                        onChange={handleGeneralChange}
                        placeholder="도로명 주소 또는 지번 주소 입력 (필수)"
                        required
                    />
                    {/* toAddress (도착지 주소) */}
                    <FormGroup
                        label="도착지 주소"
                        name="toAddress"
                        value={formData.toAddress}
                        onChange={handleGeneralChange}
                        placeholder="도로명 주소 또는 지번 주소 입력 (필수)"
                        required
                    />
                </div>
            </div>

            {/* 2-2. 건물 정보 */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-200 border-b border-gray-700 pb-2">출발지/도착지 건물 정보</h3>
                <div className="flex flex-wrap gap-6 justify-center lg:justify-between">
                    {/* fromBuildingInfo */}
                    <BuildingForm
                        title="출발지"
                        info={formData.fromBuildingInfo}
                        onChange={handleBuildingInfoChange('fromBuildingInfo')}
                    />
                    {/* toBuildingInfo */}
                    <BuildingForm
                        title="도착지"
                        info={formData.toBuildingInfo}
                        onChange={handleBuildingInfoChange('toBuildingInfo')}
                    />
                </div>
            </div>
        </section>
    );

    // ---------------------- Step 3: 추가 요청 및 최종 확인 ----------------------
    const renderStep3 = () => (
        <section className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-200 mb-6 border-l-4 border-amber-600 pl-3">3. 추가 요청 및 최종 확인</h2>
            
            {/* 3-1. 기타 요청 사항 */}
            <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-200 border-b border-gray-700 pb-2">기타 요청 사항 (선택)</h3>
                <FormGroup
                    label="추가 요청 및 특이 사항"
                    type="textarea"
                    name="additionalRequests"
                    value={formData.additionalRequests}
                    onChange={handleGeneralChange}
                    placeholder="예: 에어컨 분리/설치 요청, 입주 시간 관련 특이 사항, 사다리차 사용 시간 등 (선택)"
                    required={false}
                />
            </div>

            {/* 3-2. 최종 요약/확인 */}
            <div className="p-6 bg-gray-800 border-2 border-gray-700 rounded-xl shadow-inner space-y-4">
                <h3 className="text-xl font-extrabold text-amber-500 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    요청 정보 최종 확인
                </h3>
                <p className="text-sm text-gray-400">제출 전 모든 정보를 다시 한 번 확인해주세요.</p>
                
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <li className="font-medium text-gray-300">이사 날짜: <span className="font-bold text-gray-100">{formData.moveDate || '미정'}</span></li>
                    <li className="font-medium text-gray-300">짐량 정보: <span className="font-bold text-gray-100">{formData.volumeInfo || '미입력'}</span></li>
                    <li className="font-medium text-gray-300">출발지: <span className="font-bold text-gray-100 truncate">{formData.fromAddress || '미입력'}</span></li>
                    <li className="font-medium text-gray-300">도착지: <span className="font-bold text-gray-100 truncate">{formData.toAddress || '미입력'}</span></li>
                    <li className="font-medium text-gray-300">배치도 ID: <span className="font-bold text-gray-100">{formData.layoutId || '없음'}</span></li>
                    <li className="col-span-1 sm:col-span-2 font-medium text-gray-300">기타 요청 사항:
                        <span className="font-normal text-gray-100 block mt-1 p-2 bg-gray-700 rounded-md border border-gray-600 whitespace-pre-wrap">{formData.additionalRequests || '없음'}</span>
                    </li>
                </ul>
            </div>
        </section>
    );


    // =======================================================
    // 6. Main Render
    // =======================================================

    return (
        <div className="p-4 sm:p-8 bg-gray-900 min-h-screen font-sans">
            <form onSubmit={handleSubmit} className="max-w-6xl mx-auto bg-gray-800 shadow-2xl rounded-xl p-6 sm:p-10 space-y-10">
                
                {/* 헤더 */}
                <header className="pb-4 border-b-4 border-gray-700">
                    <h1 className="text-3xl font-extrabold text-gray-100">새로운 이사 견적 요청하기</h1>
                    <p className="mt-2 text-gray-400">총 3단계로 견적 요청 정보를 입력합니다. 모든 필수 항목(<span className="text-red-400">*</span>)을 채워주세요.</p>
                </header>

                {/* 단계 표시기 */}
                <StepIndicator />

                {/* 유효성 검사 에러 메시지 */}
                {validationError && (
                    <div className="p-4 bg-red-900 bg-opacity-30 text-red-300 border border-red-500 rounded-lg font-medium animate-pulse">
                        {validationError}
                    </div>
                )}

                {/* 단계별 내용 */}
                <div className="min-h-[400px]">
                    {currentStep === 1 && renderStep1()}
                    {currentStep === 2 && renderStep2()}
                    {currentStep === 3 && renderStep3()}
                </div>

                {/* 하단 네비게이션 버튼 */}
                <footer className="flex justify-between pt-8 border-t-2 border-gray-700">
                    {/* 이전 버튼 (보조 버튼 스타일) */}
                    <button
                        type="button"
                        onClick={handlePrev}
                        disabled={currentStep === 1}
                        className={`px-6 py-3 rounded-xl font-bold transition duration-300
                            ${currentStep === 1
                                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-700 text-white hover:bg-gray-600 hover:shadow-md'
                            }`}
                    >
                        &larr; 이전 단계
                    </button>
                    
                    {/* 다음/제출 버튼 (주요 버튼 스타일) */}
                    {currentStep < 3 ? (
                        <button
                            type="button"
                            onClick={handleNext}
                            className="px-6 py-3 bg-amber-600 text-black font-bold rounded-xl shadow-lg transition duration-300 hover:bg-amber-700 hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-amber-300 flex items-center space-x-2"
                        >
                            <span>다음 단계로</span>
                            <span className="transform translate-y-px text-black">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                            </span>
                        </button>
                    ) : (
                        <button
                            type="submit"
                            className="px-8 py-3 bg-amber-600 text-black text-xl font-bold rounded-xl shadow-xl transition duration-300 hover:bg-amber-700 hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-amber-300"
                        >
                            ✔️ 최종 견적 요청 제출하기
                        </button>
                    )}
                </footer>
            </form>
        </div>
    );
};

export default App;