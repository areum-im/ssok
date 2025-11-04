package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.dto.LayoutResponse;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;


import java.util.List;
import java.util.NoSuchElementException;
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
        .thumbnailImage(request.getThumbnailImage()) // HW가 추가
        .roomLayoutId(request.getRoomLayoutId()) // HW가 추가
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
        .orElseThrow(() -> new NoSuchElementException("레이아웃을 찾을 수 없습니다: " + layoutId));

    // 🚨 인가(Authorization) 검증: 레이아웃의 주인과 요청자가 일치하는지 확인합니다.
    if (!layout.getUserId().equals(userId)) {
      // Spring Security가 403 Forbidden을 던질 수 있도록 AccessDeniedException을 사용하거나,
      // IllegalArgumentException을 던지고 Global Exception Handler에서 처리할 수 있습니다.
      // MVP에서는 간단하게 RuntimeException을 사용하여 접근 거부를 표현합니다.
      throw new AccessDeniedException("해당 레이아웃에 접근할 권한이 없습니다.");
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
  /**
   * Layout 데이터를 삭제합니다.
   * - 1. 리소스가 존재하는지 확인 (없으면 404)
   * - 2. 요청자가 소유자인지 확인 (아니면 403)
   * - 3. 삭제 실행
   * @param layoutId 삭제할 레이아웃 ID
   * @param userId 현재 인증된 사용자 ID
   */
  @Transactional // 삭제는 트랜잭션이 필요합니다.
  public void deleteLayout(String layoutId, String userId) {

    // 1. 리소스 존재 여부 확인 (404 Not Found)
    // NoSuchElementException은 GlobalExceptionHandler에서 404로 매핑됩니다.
    Layout layout = layoutRepository.findById(layoutId)
        .orElseThrow(() -> new NoSuchElementException("삭제할 레이아웃을 찾을 수 없습니다: " + layoutId));

    // 2. 인가(Authorization) 검증 (403 Forbidden)
    // AccessDeniedException은 GlobalExceptionHandler에서 403으로 매핑됩니다.
    if (!layout.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 레이아웃을 삭제할 권한이 없습니다.");
    }

    // 3. 삭제 실행
    layoutRepository.delete(layout);
  }

  /**
   * 3D 배치 데이터를 수정합니다.
   * @param layoutId 수정할 레이아웃 ID
   * @param request 수정 요청 데이터
   * @param userId 현재 인증된 사용자 ID
   * @return 수정된 Layout의 응답 DTO
   */
  @Transactional
  public LayoutResponse updateLayout(String layoutId, LayoutSaveRequest request, String userId) {
    Layout existingLayout = layoutRepository.findById(layoutId)
        .orElseThrow(() -> new NoSuchElementException("수정할 레이아웃을 찾을 수 없습니다: " + layoutId));

    // 인가(Authorization) 검증: 레이아웃의 주인과 요청자가 일치하는지 확인합니다.
    if (!existingLayout.getUserId().equals(userId)) {
      throw new AccessDeniedException("해당 레이아웃을 수정할 권한이 없습니다.");
    }

    existingLayout.setName(request.getName());
    existingLayout.setDescription(request.getDescription());
    existingLayout.setLayoutData(request.getLayoutData());
    existingLayout.setThumbnailImage(request.getThumbnailImage());
    existingLayout.setRoomLayoutId(request.getRoomLayoutId());

    Layout updatedLayout = layoutRepository.save(existingLayout);

    return LayoutResponse.of(updatedLayout);
  }

}