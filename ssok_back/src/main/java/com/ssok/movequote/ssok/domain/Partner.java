package com.ssok.movequote.ssok.domain;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.CreatedDate; // CreatedDate import 추가

import java.time.LocalDateTime;
import java.util.List;
//파트너 목록페이지용
/**
 * 파트너(Vendor) 정보를 나타내는 도메인 모델.
 * MongoDB의 'partners' 컬렉션에 매핑됩니다.
 * (Vendor 역할의 User와는 별개로, 서비스 제공 주체로서의 정보를 담습니다.)
 */
@Document(collection = "partners")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@CompoundIndex(name = "category_region_idx", def = "{'category': 1, 'region': 1}")
public class Partner {

  @Id
  private String id; // 파트너의 고유 ID (Vendor ID와 동일하게 사용 가능)

  private String name; // 업체명

  // 💡 필터링 조건
  private String category; // 이사 종류 (예: 포장이사, 일반이사)
  private String region; // 서비스 주요 지역 (예: 서울, 경기)

  // 💡 정렬 조건
  private double rating; // 평균 별점 (PartnerCard.tsx에서 사용)
  private long reviewCount; // 리뷰 개수 (PartnerCard.tsx에서 사용)

  // 기타 정보
  private String profileImageUrl; // 프로필 이미지 URL (PartnerCard.tsx에서 사용)
  private String description; // 업체 소개 (PartnerCard.tsx에서 사용)
  private List<String> services; // 제공 서비스 목록 (PartnerCard.tsx에서 사용)

  private String contact; // 연락처 (PartnerDetail에서 사용)

  // 상세 정보
  private String longDescription; // 상세 업체 소개 (PartnerDetail에서 사용)
  private String workingHours; // 영업 시간
  private String serviceArea; // 서비스 지역
  private String experience; // 경력
  private String teamSize; // 팀 규모
  private String insurance; // 보험
  private String businessNumber; // 사업자 번호

  private boolean isVerified; // 검증 여부
  private boolean isActive; // 서비스 활성화 여부
  private String geminiSummary;
  //파트너가 Gemini를 통해 개선한 영업 문구를 저장하여 파트너 목록/상세 페이지에서 활용.

  @CreatedDate // 생성일시 자동 주입
  private LocalDateTime createdAt; // 생성일시
}