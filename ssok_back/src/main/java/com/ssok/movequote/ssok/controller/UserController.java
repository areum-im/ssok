package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.EstimateRequestResponse; // 견적 요청 리스트 DTO
import com.ssok.movequote.ssok.dto.LayoutResponse; // 배치도 리스트 DTO
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.dto.UserLoginResponse;
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.dto.UserUpdateRequest;
import com.ssok.movequote.ssok.security.JwtTokenProvider;
import com.ssok.movequote.ssok.service.UserService;
import com.ssok.movequote.ssok.service.EstimateRequestService;
import com.ssok.movequote.ssok.service.LayoutService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

  private final UserService userService;
  private final AuthenticationManager authenticationManager;
  private final JwtTokenProvider jwtTokenProvider;

  // 마이페이지 정보 조회를 위한 Service 주입
  private final EstimateRequestService estimateRequestService;
  private final LayoutService layoutService;

  // --------------------------------------------------------------------------
  // 1. 회원가입 및 로그인
  // --------------------------------------------------------------------------

  @PostMapping("/signup")
  public ResponseEntity<User> signUp(@Valid @RequestBody UserSignUpRequest request) {
    User newUser = userService.signUp(request);
    return ResponseEntity.ok(newUser);
  }

  @PostMapping("/login")
  public ResponseEntity<UserLoginResponse> login(@Valid @RequestBody UserLoginRequest request) {

    // 1. 인증 시도
    UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
        request.getEmail(),
        request.getPassword()
    );
    Authentication authentication = authenticationManager.authenticate(authenticationToken);

    // 2. JWT 토큰 생성
    User authenticatedUser = (User) authentication.getPrincipal();
    String token = jwtTokenProvider.generateToken(authenticatedUser);

    // 3. 응답 반환
    String createdAtStr = "";
    if (authenticatedUser.getCreatedAt() != null) {
      createdAtStr = authenticatedUser.getCreatedAt().toString();
    } else if (authenticatedUser.getId() != null) {
      try {
        long timestamp = Long.parseLong(authenticatedUser.getId().substring(0, 8), 16) * 1000;
        createdAtStr = java.time.Instant.ofEpochMilli(timestamp)
            .atZone(java.time.ZoneId.systemDefault())
            .toLocalDateTime()
            .toString();
      } catch (Exception e) {
        createdAtStr = java.time.LocalDateTime.now().toString();
      }
    }

    return ResponseEntity.ok(UserLoginResponse.builder()
        .token(token)
        .email(authenticatedUser.getEmail())
        .role(authenticatedUser.getRole().name())
        .createdAt(createdAtStr)
        .companyName(authenticatedUser.getCompanyName())
        .build());
  }

  // --------------------------------------------------------------------------
  // 2. 마이페이지/대시보드 리스트 (ROLE_USER 전용)
  // --------------------------------------------------------------------------

  /**
   * GET /api/v1/users/my : 현재 인증된 사용자의 기본 정보 조회 (프로필)
   */
  @GetMapping("/my")
  public ResponseEntity<User> getMyProfile(@AuthenticationPrincipal User user) {
    return ResponseEntity.ok(user);
  }

  /**
   * GET /api/v1/users/my/estimates : 현재 사용자의 견적 요청 목록 조회 (마이페이지 대시보드 리스트)
   * Response DTO(EstimateRequestResponse)는 요청 ID, 요청 날짜, 상태 등을 포함합니다.
   */
  @GetMapping("/my/estimates")
  public ResponseEntity<List<EstimateRequestResponse>> getMyEstimateRequests(@AuthenticationPrincipal User user) {

    // EstimateRequestResponse DTO에는 다음 정보가 포함됩니다.
    // - id: Request ID
    // - requestedAt: Date
    // - status: Status
    // (Actions는 클라이언트에서 ID와 Status를 기반으로 구현)
    List<EstimateRequestResponse> responses = estimateRequestService.getMyRequests(user.getId());

    return ResponseEntity.ok(responses);
  }

  /**
   * GET /api/v1/users/my/layouts : 현재 사용자의 저장된 3D 배치도 목록 조회
   */
  @GetMapping("/my/layouts")
  public ResponseEntity<List<LayoutResponse>> getMyLayouts(@AuthenticationPrincipal User user) {

    List<LayoutResponse> responses = layoutService.getMyLayouts(user.getId());

    return ResponseEntity.ok(responses);
  }

  // 💡 참고: 기존에 논의했던 GET /my/dashboard (카운트 요약) 엔드포인트는
  // 요청하신 '리스트 형태'에 맞추기 위해 제거하고, /my/estimates를 사용합니다.
  // --------------------------------------------------------------------------
  // 3. 회원 정보 수정
  // --------------------------------------------------------------------------

  /**
   * PUT /api/v1/users/my : 현재 인증된 사용자의 정보 수정
   */
  @PutMapping("/my")
  public ResponseEntity<User> updateMyProfile(@AuthenticationPrincipal User user,
                                              @Valid @RequestBody UserUpdateRequest request) {
    User updatedUser = userService.updateUser(user.getId(), request);
    return ResponseEntity.ok(updatedUser);
  }

  /**
   * POST /api/v1/users/my/profile-image : 프로필 이미지 업로드
   */
  @PostMapping("/my/profile-image")
  public ResponseEntity<Map<String, String>> uploadProfileImage(
      @RequestParam("profileImage") MultipartFile file,
      @AuthenticationPrincipal User user) throws IOException { // IOException 추가

    String imageUrl = userService.uploadProfileImage(user.getId(), file);
    return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
  }

  /**
   * DELETE /api/v1/users/my : 현재 인증된 사용자를 탈퇴 처리합니다.
   */
  @DeleteMapping("/my")
  public ResponseEntity<Void> deleteMyAccount(@AuthenticationPrincipal User user) {
    userService.deleteUser(user.getId());
    return ResponseEntity.noContent().build(); // 204 No Content
  }
}