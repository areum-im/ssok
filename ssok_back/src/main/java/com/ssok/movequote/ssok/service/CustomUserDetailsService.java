package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service // 비즈니스 로직을 담당하는 서비스 계층임을 명시
@RequiredArgsConstructor // Lombok: final 필드에 대한 생성자를 자동 생성하여 의존성을 주입합니다.
public class CustomUserDetailsService implements UserDetailsService {

  private final UserRepository userRepository; // User Repository 의존성 주입

  /**
   * Spring Security의 loadUserByUsername 메서드를 오버라이딩합니다.
   * JWT에서는 이 'username' 파라미터가 토큰에서 추출한 사용자 이메일(Subject)이 됩니다.
   * * @param username JWT에서 추출한 사용자 이메일
   * @return UserDetails (User 객체)
   * @throws UsernameNotFoundException 해당 이메일의 사용자가 DB에 없을 경우
   */
  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    // 1. UserRepository를 사용하여 MongoDB에서 사용자 정보(User)를 이메일로 조회합니다.
    Optional<User> userOptional = userRepository.findByEmail(username);

    // 2. 사용자가 존재하지 않으면 예외를 발생시켜 인증 실패를 알립니다.
    if (userOptional.isEmpty()) {
      throw new UsernameNotFoundException("사용자를 찾을 수 없습니다: " + username);
    }

    // 3. Optional에서 User 객체를 꺼내어 UserDetails 타입으로 반환합니다.
    // User 도메인 클래스가 UserDetails를 구현했기 때문에 바로 반환 가능합니다.
    return userOptional.get();
  }
}