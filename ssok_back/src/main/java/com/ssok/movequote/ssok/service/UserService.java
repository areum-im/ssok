package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.dto.UserLoginResponse;
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder; // SecurityConfig에서 Bean으로 등록됨
  private final JwtTokenProvider jwtTokenProvider; // JWT 토큰 생성기

  /**
   * 회원가입 로직
   */
  @Transactional
  public User signUp(UserSignUpRequest request) {
    // 1. 이메일 중복 확인
    if (userRepository.findByEmail(request.getEmail()).isPresent()) {
      throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + request.getEmail());
    }

    // 2. 비밀번호 암호화
    String encodedPassword = passwordEncoder.encode(request.getPassword());

    // 3. User 객체 생성
    User user = User.builder()
        .email(request.getEmail())
        .password(encodedPassword)
        .name(request.getName())
        .contact(request.getContact())
        // 요청의 role 문자열을 User.Role Enum으로 변환
        .role(User.Role.valueOf(request.getRole().toUpperCase()))
        // 파트너 전용 정보 (VENDOR인 경우에만 저장)
        .companyName(request.getCompanyName())
        .businessRegistrationNumber(request.getBusinessRegistrationNumber())
        .businessLicenseUrl(request.getBusinessLicenseUrl())
        // serviceAreas 문자열을 쉼표(,) 기준으로 List로 변환 (간소화)
        .serviceAreas(request.getServiceAreas() != null ?
            Arrays.asList(request.getServiceAreas().split(",")) : null)
        .build();

    // 4. DB에 저장 후 반환
    return userRepository.save(user);
  }

  /**
   * 로그인 로직 (JWT 토큰 발급)
   */
  @Transactional(readOnly = true)
  public UserLoginResponse login(UserLoginRequest request) {
    // 1. 사용자 이메일로 DB에서 User 정보 조회
    Optional<User> userOptional = userRepository.findByEmail(request.getEmail());

    if (userOptional.isEmpty()) {
      throw new IllegalArgumentException("이메일 또는 비밀번호가 잘못되었습니다.");
    }

    User user = userOptional.get();

    // 2. 비밀번호 일치 여부 확인
    // 암호화된 비밀번호와 평문 비밀번호를 비교합니다.
    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
      throw new IllegalArgumentException("이메일 또는 비밀번호가 잘못되었습니다.");
    }

    // 3. 인증 성공: JWT 토큰 생성 및 반환
    String token = jwtTokenProvider.generateToken(user);

    return UserLoginResponse.builder()
        .token(token)
        .email(user.getEmail())
        .role(user.getRole().name())
        .build();
  }
}