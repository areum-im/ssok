package com.ssok.movequote.ssok.security;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.service.CustomUserDetailsService;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor; // Lombok: final 필드 생성자 자동 생성
import lombok.extern.slf4j.Slf4j; // Lombok: Logger 자동 추가
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Slf4j
@Component
@RequiredArgsConstructor // Lombok: final 필드(userDetailsService)에 대한 생성자 주입
public class JwtTokenProvider {

  // application.properties에서 설정한 JWT Secret Key를 주입받습니다.
  // @Value는 final이 아니므로 @RequiredArgsConstructor가 아닌 Spring이 직접 주입합니다.
  @Value("${app.jwt.secret}")
  private String jwtSecret;

  // CustomUserDetailsService를 final로 선언하여 생성자 주입받습니다.
  private final CustomUserDetailsService userDetailsService;

  // JWT 토큰 만료 시간 (예: 24시간 = 86,400,000 밀리초)
  private static final long JWT_EXPIRATION_MS = 86400000L;

  private Key key;

  // 의존성 주입 후, Secret Key를 안전한 Key 객체로 변환합니다.
  @PostConstruct
  public void init() {
    // Base64 인코딩된 문자열에서 Key를 생성
    this.key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
  }

  /**
   * JWT 토큰 생성
   */
  public String generateToken(User user) {
    Date now = new Date();
    Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION_MS);

    return Jwts.builder()
        .setSubject(user.getEmail()) // 토큰의 주체(Subject) = 사용자 이메일
        .claim("roles", user.getRole().name()) // 사용자 역할 정보 포함 (CLAIM)
        .setIssuedAt(new Date()) // 토큰 발행 시간
        .setExpiration(expiryDate) // 토큰 만료 시간
        .signWith(key, SignatureAlgorithm.HS512) // 서명 설정
        .compact();
  }

  /**
   * 토큰에서 사용자 ID(이메일)를 추출합니다.
   */
  public String getUserIdFromJWT(String token) {
    Claims claims = Jwts.parserBuilder()
        .setSigningKey(key)
        .build()
        .parseClaimsJws(token)
        .getBody();

    return claims.getSubject();
  }

  /**
   * JWT 토큰의 유효성을 검증합니다.
   */
  public boolean validateToken(String authToken) {
    try {
      Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(authToken);
      return true;
    } catch (io.jsonwebtoken.security.SecurityException | MalformedJwtException ex) {
      log.error("잘못된 JWT 서명입니다.", ex);
    } catch (ExpiredJwtException ex) {
      log.error("만료된 JWT 토큰입니다.", ex);
    } catch (UnsupportedJwtException ex) {
      log.error("지원되지 않는 JWT 토큰입니다.", ex);
    } catch (IllegalArgumentException ex) {
      log.error("JWT 토큰 문자열이 비어있습니다.", ex);
    }
    return false;
  }

  /**
   * 토큰을 기반으로 Spring Security 인증 객체(Authentication)를 생성합니다.
   */
  public Authentication getAuthentication(String token) {
    String userEmail = getUserIdFromJWT(token);

    // CustomUserDetailsService를 통해 DB에서 사용자 정보 로드
    User userDetails = (User) userDetailsService.loadUserByUsername(userEmail);

    // UsernamePasswordAuthenticationToken 생성 (인증 완료 상태)
    // Credentials (두번째 파라미터)에 토큰을 넣어주는 것은 일반적인 패턴입니다.
    return new UsernamePasswordAuthenticationToken(userDetails, token, userDetails.getAuthorities());
  }
}