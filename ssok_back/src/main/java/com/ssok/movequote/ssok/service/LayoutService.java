package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.dto.LayoutResponse;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LayoutService {

  private final LayoutRepository layoutRepository;

  /**
   * 3D 배치 데이터를 저장합니다.
   * @param request 저장 요청 데이터
   * @param userId 현재 인증된 사용자 ID
   * @return 저장된 Layout의 응답 DTO
   */
  @Transactional
  public LayoutResponse saveLayout(LayoutSaveRequest request, String userId) {

    // 1. Layout 객체 생성 및 데이터 매핑
    Layout layout = Layout.builder()
        .userId(userId) // JWT를 통해 얻은 사용자 ID 저장
        .name(request.getName())
        .description(request.getDescription())
        .layoutData(request.getLayoutData())
//        .createdAt(LocalDateTime.now())
//        .updatedAt(LocalDateTime.now())
        .build();

    // 2. DB에 저장 (Auditing으로 자동 저장)
    Layout savedLayout = layoutRepository.save(layout);

    // 3. 응답 DTO로 변환 후 반환
    return LayoutResponse.of(savedLayout);
  }

  /**
   * 특정 레이아웃 ID로 데이터를 조회합니다.
   * @param layoutId 레이아웃 ID
   * @return LayoutResponse DTO
   */
  @Transactional(readOnly = true)
  public LayoutResponse getLayout(String layoutId, String userId) { // 🚨 userId 파라미터 추가

    Layout layout = layoutRepository.findById(layoutId)
        .orElseThrow(() -> new IllegalArgumentException("레이아웃을 찾을 수 없습니다: " + layoutId));

    // 🚨 인가(Authorization) 검증: 레이아웃의 주인과 요청자가 일치하는지 확인합니다.
    if (!layout.getUserId().equals(userId)) {
      // Spring Security가 403 Forbidden을 던질 수 있도록 AccessDeniedException을 사용하거나,
      // IllegalArgumentException을 던지고 Global Exception Handler에서 처리할 수 있습니다.
      // MVP에서는 간단하게 RuntimeException을 사용하여 접근 거부를 표현합니다.
      throw new RuntimeException("해당 레이아웃에 접근할 권한이 없습니다.");
    }

    return LayoutResponse.of(layout);
  }

  /**
   * 특정 사용자의 모든 레이아웃 목록을 최신 순으로 조회합니다.
   * @param userId 현재 인증된 사용자 ID
   * @return LayoutResponse DTO 목록
   */
  @Transactional(readOnly = true)
  public List<LayoutResponse> getMyLayouts(String userId) {
    List<Layout> layouts = layoutRepository.findAllByUserIdOrderByCreatedAtDesc(userId);

    return layouts.stream()
        .map(LayoutResponse::of)
        .collect(Collectors.toList());
  }
}