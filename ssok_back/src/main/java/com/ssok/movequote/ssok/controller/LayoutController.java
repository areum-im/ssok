// Spring기존 controller 구조
//package com.ssok.movequote.ssok.controller;
//
//import com.ssok.movequote.ssok.dto.LayoutResponse;
//import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
//import com.ssok.movequote.ssok.service.LayoutService;
//import com.ssok.movequote.ssok.domain.User; // @AuthenticationPrincipal 사용을 위해 User 도메인 import
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.security.core.annotation.AuthenticationPrincipal;
//import org.springframework.web.bind.annotation.*;
//import io.swagger.v3.oas.annotations.Parameter;
//
//import java.util.List;
//
//@RestController
//@RequestMapping("/api/v1/layouts")
//@RequiredArgsConstructor
//public class LayoutController {
//
//  private final LayoutService layoutService;
//
//  /**
//   * POST /api/v1/layouts : 3D 배치도 저장
//   * @AuthenticationPrincipal을 사용하여 JWT에서 추출된 사용자 정보를 가져옵니다.
//   */
//  @PostMapping
//  public ResponseEntity<LayoutResponse> saveLayout(
//      @Valid @RequestBody LayoutSaveRequest request,
//      @AuthenticationPrincipal User user) { // JWT 인증 성공 시 Spring Security Context에서 User 객체 주입
//
//    // 인증된 사용자 ID를 서비스 로직에 전달합니다.
//    LayoutResponse response = layoutService.saveLayout(request, user.getId());
//
//    return ResponseEntity.status(HttpStatus.CREATED).body(response);
//  }
//
//  /**
//   * GET /api/v1/layouts/{id} : 특정 배치도 데이터 조회
//   */
//  @GetMapping("/{id}")
//  public ResponseEntity<LayoutResponse> getLayout(@PathVariable String id, @AuthenticationPrincipal User user) {
//    // 실제 운영 시에는 'user' 객체를 사용하여 해당 레이아웃이 본인 것인지 검증하는 로직이 추가되어야 합니다.
//    LayoutResponse response = layoutService.getLayout(id, user.getId());
//
//    // MVP 단계에서는 단순 조회만 허용
//    return ResponseEntity.ok(response);
//  }
//
//  /**
//   * GET /api/v1/layouts : 내 배치도 목록 조회
//   */
//  @GetMapping
//  public ResponseEntity<List<LayoutResponse>> getMyLayouts(@AuthenticationPrincipal User user) {
//
//    List<LayoutResponse> responses = layoutService.getMyLayouts(user.getId());
//
//    return ResponseEntity.ok(responses);
//  }
//  /**
//   * DELETE /api/v1/layouts/{id} : 특정 배치도 데이터 삭제
//   * - REST 규약에 따라 성공 시 204 No Content를 반환합니다.
//   */
//  @DeleteMapping("/{id}") // 👈 URI와 DELETE 메서드를 매핑
//  public ResponseEntity<Void> deleteLayout(
//      @PathVariable String id, // 삭제할 레이아웃 ID
//      @AuthenticationPrincipal User user) { // JWT에서 추출된 사용자 정보
//
//    // 서비스 계층의 삭제 로직 호출 (인가/존재 여부 검증 포함)
//    layoutService.deleteLayout(id, user.getId());
//
//    // 삭제 성공 시 HTTP 204 No Content 반환
//    return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
//  }
//
//  /**
//   * PUT /api/v1/layouts/{id} : 3D 배치도 수정
//   * @AuthenticationPrincipal을 사용하여 JWT에서 추출된 사용자 정보를 가져옵니다.
//   */
//  @PutMapping("/{id}")
//  public ResponseEntity<LayoutResponse> updateLayout(
//      @PathVariable String id,
//      @Valid @RequestBody LayoutSaveRequest request,
//      @AuthenticationPrincipal User user) {
//
//    LayoutResponse response = layoutService.updateLayout(id, request, user.getId());
//
//    return ResponseEntity.ok(response);
//  }
//}

//Flask 연동 컨트롤러
package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.dto.LayoutResponse;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import com.ssok.movequote.ssok.service.LayoutService;
import com.ssok.movequote.ssok.domain.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/layouts")
@RequiredArgsConstructor
public class LayoutController {

  private final LayoutService layoutService;

  /**
   * POST /api/v1/layouts : 3D 배치도 저장 (JSON)
   * @AuthenticationPrincipal을 사용하여 JWT에서 추출된 사용자 정보를 가져옵니다.
   */
  @PostMapping
  public ResponseEntity<LayoutResponse> saveLayout(
          @Valid @RequestBody LayoutSaveRequest request,
          @AuthenticationPrincipal User user) { // JWT 인증 성공 시 Spring Security Context에서 User 객체 주입

    // 인증된 사용자 ID를 서비스 로직에 전달합니다.
    LayoutResponse response = layoutService.saveLayout(request, user.getId());

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * POST /api/v1/layouts/upload : 3D 배치도 업로드 (Flask 연동)
   */
  @PostMapping("/upload")
  public ResponseEntity<LayoutResponse> uploadLayout(
      @RequestPart("file") MultipartFile file,
      @RequestPart("metadata") @Valid LayoutSaveRequest request,
      @AuthenticationPrincipal User user
  ) {
    // JWT 인증된 사용자 ID를 서비스에 전달
    LayoutResponse response = layoutService.uploadLayout(file, request, user.getId());

    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * GET /api/v1/layouts/{id} : 특정 배치도 데이터 조회
   */
  @GetMapping("/{id}")
  public ResponseEntity<LayoutResponse> getLayout(
      @PathVariable String id,
      @AuthenticationPrincipal User user
  ) {
    LayoutResponse response = layoutService.getLayout(id, user.getId());
    return ResponseEntity.ok(response);
  }

  /**
   * GET /api/v1/layouts : 내 배치도 목록 조회
   */
  @GetMapping
  public ResponseEntity<List<LayoutResponse>> getMyLayouts(
      @AuthenticationPrincipal User user
  ) {
    List<LayoutResponse> responses = layoutService.getMyLayouts(user.getId());
    return ResponseEntity.ok(responses);
  }

  /**
   * DELETE /api/v1/layouts/{id} : 특정 배치도 삭제
   */
  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteLayout(
      @PathVariable String id,
      @AuthenticationPrincipal User user
  ) {
    layoutService.deleteLayout(id, user.getId());
    return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
  }

  /**
   * PUT /api/v1/layouts/{id} : 3D 배치도 수정
   */
  @PutMapping("/{id}")
  public ResponseEntity<LayoutResponse> updateLayout(
      @PathVariable String id,
      @RequestBody @Valid LayoutSaveRequest request,
      @AuthenticationPrincipal User user
  ) {
    LayoutResponse response = layoutService.updateLayout(id, request, user.getId());
    return ResponseEntity.ok(response);
  }
}
