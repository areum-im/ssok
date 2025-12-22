package com.ssok.movequote.ssok.domain;

import java.time.LocalDate;
import java.time.LocalDateTime; // ValidatedAddress import 추가
import java.util.List;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.ssok.movequote.ssok.client.dto.MapValidatedAddress;
import com.ssok.movequote.ssok.domain.embeddable.BuildingInfo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.Setter;

// MongoDB의 'estimate_requests' 컬렉션에 매핑됩니다.
@Document(collection = "estimate_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EstimateRequest {

    @Id
    private String id; // MongoDB의 ObjectId

    private String userId; // 요청한 사용자 ID

    private String layoutId; // 연결된 3D 배치도 ID

    private LocalDate moveDate; // 이사 희망 날짜

    private String fromAddress; // 출발지 주소
    private MapValidatedAddress fromValidatedAddress; // 출발지 지오코딩된 주소

    private String toAddress; // 도착지 주소
    private MapValidatedAddress toValidatedAddress; // 도착지 지오코딩된 주소

    private String moveType; // 이사 유형 (예: 원룸, 아파트 등)

    private String additionalRequests; // 기타 요청사항

    private String volumeInfo; // 정량 데이터 추가

    private Status status; // 견적 요청의 현재 상태

    private BuildingInfo fromBuildingInfo; // 이사 출발하는 곳 건물 정보
    private BuildingInfo toBuildingInfo; // 이사 가는 곳 건물 정보

    // =======================================================
    // 💡 [AI/API Orchestration 결과 필드] - 이 부분을 추가해야 합니다.
    // =======================================================
    // 1. FastAPI (물류 최적화 결과)
    private Double totalVolume; // 짐의 총 부피 (m³)
    private String estimatedTrucks; // 최적 트럭 조합 (예: "2.5톤 1대, 1톤 1대")

    // 2. 지도 API (이동 정보)
    private Double distanceKm; // 출발지-도착지 거리 (km)
    private String estimatedTravelTime; // 예상 이동 시간 (예: "20분")

    // 3. Gemini API (난이도 분석 결과)
    private List<String> classifiedTags; // 난이도 태그 목록 (예: [계단작업], [고가품])
    private String summarizedRequests; // 기타 요청사항 AI 요약

    // =======================================================
    // [기존 필드] 요청 방식 및 파트너 지정
    // =======================================================
    private RequestMethod requestMethod; // 요청 방식: DIRECT 또는 AUCTION
    private List<String> designatedVendorIds; // DIRECT 방식일 경우 지정된 파트너 ID 목록

    private String selectedQuoteId; // 고객이 최종 선택한 견적의 ID
    private String finalVendorId; // 최종 낙찰된 파트너 ID
    private LocalDate contractCompletedDate; // 프로젝트 완료일

    @CreatedDate
    private LocalDateTime requestedAt; // 요청 생성 시간

    // [Enum 정의는 유지]
    @Getter
    @RequiredArgsConstructor
    public enum Status {
        REQUESTED("요청됨"),
        IN_PROGRESS("견적 진행 중"),
        COMPLETED("견적 접수 완료"),
        SELECTED("낙찰됨"),
        DEPOSIT_PAID("선입금 완료"),      // ⭐ 신규: 선입금 완료
        MOVE_COMPLETED("이사 완료"),       // ⭐ 신규: 이사 완료
        BALANCE_PAID("잔금 완료"),         // ⭐ 신규: 잔금 완료
        CANCELED("취소됨");

        private final String description;
    }

    @Getter
    @RequiredArgsConstructor
    public enum RequestMethod {
        DIRECT("지정 파트너 요청"),
        AUCTION("경쟁 입찰 요청");

        private final String description;
    }
}
