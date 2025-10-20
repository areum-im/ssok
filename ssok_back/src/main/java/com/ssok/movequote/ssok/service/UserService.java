package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.UserLoginRequest; // 👈 사용하지 않지만 인터페이스 유지를 위해 남겨둠
import com.ssok.movequote.ssok.dto.UserLoginResponse; // 👈 사용하지 않지만 인터페이스 유지를 위해 남겨둠
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.security.JwtTokenProvider; // 👈 사용하지 않음 (UserController에서 토큰 생성)
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.Optional; // 👈 사용하지 않음 (로그인 로직 제거로 인해)

@Service
@RequiredArgsConstructor
public class UserService {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  // private final JwtTokenProvider jwtTokenProvider; // 👈 삭제: 로그인 로직을 UserController로 이동하며 사용되지 않음

  /**
   * 회원가입 로직 (변경 없음)
   */
  @Transactional
  public User signUp(UserSignUpRequest request) {
    // 1. 이메일 중복 확인
    if (userRepository.findByEmail(request.getEmail()).isPresent()) {
      throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + request.getEmail());
    }
    // ... (이하 로직 동일)

    // 2. 비밀번호 암호화
    String encodedPassword = passwordEncoder.encode(request.getPassword());

    // 3. User 객체 생성
    User user = User.builder()
        .email(request.getEmail())
        .password(encodedPassword)
        .name(request.getName())
        .contact(request.getContact())
        .role(User.Role.valueOf(request.getRole().toUpperCase()))
        .companyName(request.getCompanyName())
        .businessRegistrationNumber(request.getBusinessRegistrationNumber())
        .businessLicenseUrl(request.getBusinessLicenseUrl())
        .serviceAreas(request.getServiceAreas() != null ?
            Arrays.asList(request.getServiceAreas().split(",")) : null)
        .build();

    // 4. DB에 저장 후 반환
    return userRepository.save(user);
  }

  /**
   * 로그인 로직 (제거: 이제 UserController의 AuthenticationManager가 처리)
   * 이 메서드는 더 이상 호출되지 않으므로 제거하거나 빈 상태로 유지해도 무방합니다.
   * **테스트의 호환성을 위해 DTO 반환 형식만 맞춘 빈 로직으로 변경했습니다.**
   */
  @Transactional(readOnly = true)
  // 💡 변경: UserController에서 직접 인증을 처리하므로, UserService의 로그인 로직을 제거하고
  // 만약 테스트가 이 메서드를 호출한다면 예외를 발생시키도록 변경하는 것이 더 명확합니다.
  public UserLoginResponse login(UserLoginRequest request) {
    // 💡 이 메서드는 더 이상 사용하지 않으므로, 호출되면 안됨을 명시하는 예외를 던지는 것이 좋습니다.
    // 또는, 테스트 환경에서 호출되지 않도록 테스트 코드를 수정해야 합니다.
    throw new UnsupportedOperationException("로그인 로직은 UserController의 AuthenticationManager로 이동되었습니다.");
  }
}