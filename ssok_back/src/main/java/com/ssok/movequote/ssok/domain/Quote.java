//견적

package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

// MongoDB의 'quotes' 컬렉션에 매핑됩니다.
@Document(collection = "quotes")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Quote {

  @Id
  private String id; // MongoDB의 ObjectId

  private String estimateRequestId; // 이 견적이 연결된 견적 요청 ID
  private String vendorId; // 견적을 제출한 파트너 ID

  private Long quotePrice; // 제시 금액
  // =======================================================
  // 💡 [AI/API Orchestration 결과 필드] - 이 부분을 추가해야 합니다.
  // =======================================================
  private String priceAdequacyComment; // Gemini 산출: 제시 가격의 적정성 분석 코멘트
  private String vendorMessage; // 파트너가 고객에게 전달하는 메시지
  private String estimatedDuration; // 예상 소요 시간 (예: "4-5시간")
  private String availableTime; // 작업 가능 시간 (예: "오전 9시")
  private Integer workersCount; // 작업 인원 수

  // =======================================================
  // 💡 [이사 완료 관련 필드] - 2단계 결제 시스템
  // =======================================================
  private java.util.List<String> completionPhotos; // 이사 완료 사진 URL 리스트
  private LocalDateTime moveCompletedAt; // 이사 완료 시간
  private String completionMessage; // 파트너 완료 메시지

  @CreatedDate
  private LocalDateTime quotedAt; // 견적 제출 시간

}
