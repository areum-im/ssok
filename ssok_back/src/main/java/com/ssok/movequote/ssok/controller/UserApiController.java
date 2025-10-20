package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.dto.UserLoginResponse;
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController // RESTful API 컨트롤러임을 명시
@RequestMapping("/api/v1/users") // 기본 경로 설정
@RequiredArgsConstructor
public class UserApiController {

  private final UserService userService;

  /**
   * POST /api/v1/users/signup : 회원가입 엔드포인트
   */
  @PostMapping("/signup")
  public ResponseEntity<User> signUp(@Valid @RequestBody UserSignUpRequest request) {
    // UserService의 회원가입 로직을 호출하고, 저장된 User 객체를 반환합니다.
    User newUser = userService.signUp(request);

    // 민감 정보(비밀번호)가 포함되지 않은 User 객체를 반환 (JSON 직렬화 시 자동으로 필터링됨)
    return ResponseEntity.ok(newUser);
  }

  /**
   * POST /api/v1/users/login : 로그인 엔드포인트
   */
  @PostMapping("/login")
  public ResponseEntity<UserLoginResponse> login(@Valid @RequestBody UserLoginRequest request) {
    // UserService의 로그인 로직을 호출하고, JWT 토큰이 포함된 응답 객체를 반환합니다.
    //Valid 사용으로 빈값시 400 페애지 이동
    UserLoginResponse response = userService.login(request);
    return ResponseEntity.ok(response);
  }

  // TODO: 3주차 이후 마이페이지, 정보 수정 등 인증이 필요한 API를 여기에 추가합니다.
    /*
    @GetMapping("/me") // 예시: 인증이 필요한 엔드포인트
    public ResponseEntity<?> getMyInfo() {
        // Spring Security Context에서 사용자 정보를 가져와 처리합니다.
        // @AuthenticationPrincipal User userDetails가 사용될 수 있습니다.
        return ResponseEntity.ok("인증 성공: 사용자 정보 반환 예정");
    }
    */
}