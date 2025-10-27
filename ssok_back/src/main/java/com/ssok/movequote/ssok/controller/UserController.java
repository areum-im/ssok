package com.ssok.movequote.ssok.controller;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.dto.UserLoginResponse;
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.dto.UserSignupResponse;
import com.ssok.movequote.ssok.security.JwtTokenProvider;
import com.ssok.movequote.ssok.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager; // 👈 import 추가
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken; // 👈 import 추가
import org.springframework.security.core.Authentication; // 👈 import 추가
import org.springframework.security.core.userdetails.UserDetails; // 👈 import 추가
import org.springframework.web.bind.annotation.*;

@RestController // RESTful API 컨트롤러임을 명시
@RequestMapping("/api/v1/users") // 기본 경로 설정
@RequiredArgsConstructor
public class UserController {

  private final UserService userService;
  // 💡 추가: AuthenticationManager 주입
  private final AuthenticationManager authenticationManager;
  private final JwtTokenProvider jwtTokenProvider;

  /**
   * POST /api/v1/users/signup : 회원가입 엔드포인트
   */
  @PostMapping("/signup")
  // 🚨 반환 타입을 UserSignupResponse로 변경
  public ResponseEntity<UserSignupResponse> signUp(@Valid @RequestBody UserSignUpRequest request) {

    User newUser = userService.signUp(request);

    // 1. 도메인 객체(User)를 안전한 응답 DTO로 변환
    UserSignupResponse response = UserSignupResponse.of(newUser);

    // 2. RESTful 표준에 따라 201 Created 상태 코드와 함께 반환
    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }

  /**
   * POST /api/v1/users/login : 로그인 엔드포인트
   * Spring Security의 AuthenticationManager를 통해 인증을 처리합니다.
   */
  @PostMapping("/login")
  public ResponseEntity<UserLoginResponse> login(@Valid @RequestBody UserLoginRequest request) {

    // 1. 인증 시도 (AuthenticationManager 사용)
    // 이 시점에서 UserDetailsService가 호출되고, PasswordEncoder로 비밀번호 비교가 이루어집니다.
    UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
        request.getEmail(),
        request.getPassword()
    );
    // 💡 인증 실패 시 BadCredentialsException 발생 (GlobalExceptionHandler에서 400 처리)
    Authentication authentication = authenticationManager.authenticate(authenticationToken);

    // 2. JWT 토큰 생성
    // CustomUserDetailsService에서 반환하는 UserDetails 객체(CustomUserDetails 또는 User 객체)를 가져옵니다.
    // 여기서는 UserDetails를 User로 캐스팅하여 사용한다고 가정합니다.
    User authenticatedUser = (User) authentication.getPrincipal();
    String token = jwtTokenProvider.generateToken(authenticatedUser); // 👈 토큰 생성

    // 3. UserLoginResponse 객체로 반환
    return ResponseEntity.ok(UserLoginResponse.builder()
        .token(token)
        .email(authenticatedUser.getEmail())
        .role(authenticatedUser.getRole().name())
        .build());
  }

  // TODO: 기타 사용자 관련 API
}