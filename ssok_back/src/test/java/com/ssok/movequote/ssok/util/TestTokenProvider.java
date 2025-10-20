package com.ssok.movequote.ssok.util;

import com.ssok.movequote.ssok.domain.User;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets; // 👈 추가
import java.security.Key;
import java.util.Date;

/**
 * 통합 테스트 환경에서 사용할 JWT 토큰 생성 유틸리티.
 * 실제 서비스의 JwtTokenProvider와 동일한 로직을 사용합니다.
 */
@Component
public class TestTokenProvider {

  // application.properties에서 설정한 secret key를 사용합니다.
  @Value("${app.jwt.secret}")
  private String jwtSecret;

  // 만료 시간을 짧게 설정하여 테스트의 성능을 높입니다. (예: 1시간)
  private static final long TEST_JWT_EXPIRATION_MS = 3600000;

  private Key key;

  // 객체 생성 후 secret key를 기반으로 서명 키를 초기화합니다.
  public void init() {
    // 💡 수정: JwtTokenProvider와 동일하게 UTF-8을 사용하고 공백을 제거합니다.
    byte[] bytes = jwtSecret.trim().getBytes(StandardCharsets.UTF_8);
    this.key = Keys.hmacShaKeyFor(bytes);
  }

  /**
   * 특정 사용자 정보(User)를 기반으로 테스트용 JWT Access Token을 생성합니다.
   * @param user 토큰의 subject와 권한 정보의 기반이 되는 User 객체
   * @return 생성된 JWT 문자열
   */
  public String createToken(User user) {
    if (this.key == null) {
      init(); // 키가 초기화되지 않았을 경우를 대비하여 호출
    }

    Date now = new Date();
    Date expiryDate = new Date(now.getTime() + TEST_JWT_EXPIRATION_MS);

    return Jwts.builder()
        .setSubject(user.getEmail())
        .claim("roles", user.getRole().name())
        .setIssuedAt(new Date())
        .setExpiration(expiryDate)
        .signWith(key, SignatureAlgorithm.HS512)
        .compact();
  }
}