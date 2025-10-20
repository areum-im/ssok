package com.ssok.movequote.ssok.security;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.service.CustomUserDetailsService;
import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders; // 사용하지 않더라도 기존 코드에서 참조하므로 유지
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets; // UTF-8 바이트 변환용
import java.security.Key;
import java.util.Date;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {

  @Value("${app.jwt.secret}")
  private String jwtSecret;

  private final CustomUserDetailsService userDetailsService;

  private static final long JWT_EXPIRATION_MS = 86400000; // 24시간

  private Key key;

  /**
   * Secret Key를 초기화합니다.
   * Secret Key 문자열을 UTF-8 바이트로 변환하여 서명 키(Key)를 생성합니다.
   * 기존의 복잡한 Base64 디코딩 시도 로직을 제거하고,
   * 가장 일반적이고 안정적인 UTF-8 문자열 변환을 사용하여 에러를 방지합니다.
   */
  @PostConstruct
  public void init() {
    // 1. Secret Key 문자열의 앞뒤 공백을 제거하고(trim), UTF-8 바이트 배열로 명시적으로 변환합니다.
    // 이는 환경에 따른 인코딩 문제 및 설정 파일의 숨겨진 공백 오류를 방지합니다.
    byte[] keyBytes = jwtSecret.trim().getBytes(StandardCharsets.UTF_8);

    // 2. HS512 알고리즘의 최소 요구 길이(64바이트)를 검증합니다.
    if (keyBytes.length * 8 < 512) {
      log.warn("🚨 JWT Secret Key가 512비트(64바이트) 미만입니다. HS512 사용을 위해 안전한 길이의 키를 동적으로 생성합니다.");
      // 길이가 짧을 경우, HS512에 적합한 안전한 길이의 키를 동적으로 생성합니다.
      key = Keys.secretKeyFor(SignatureAlgorithm.HS512);
    } else {
      // 길이가 충분하면 설정된 키를 사용합니다.
      key = Keys.hmacShaKeyFor(keyBytes);
    }
  }

  /**
   * 특정 사용자 정보(User)를 기반으로 JWT Access Token을 생성합니다.
   */
  public String generateToken(User user) {
    Date now = new Date();
    Date expiryDate = new Date(now.getTime() + JWT_EXPIRATION_MS);

    return Jwts.builder()
        .setSubject(user.getEmail()) // 토큰의 제목(Subject)에 사용자 이메일 사용
        .claim("roles", user.getRole().name()) // Custom Claim으로 역할(Role) 추가
        .setIssuedAt(new Date()) // 토큰 발급 시간
        .setExpiration(expiryDate) // 토큰 만료 시간
        .signWith(key, SignatureAlgorithm.HS512)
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
      log.error("잘못된 JWT 서명입니다. (MalformedJwtException 포함)", ex);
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
    UserDetails userDetails = userDetailsService.loadUserByUsername(userEmail);
    return new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
  }
}