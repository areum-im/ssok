package com.ssok.movequote.ssok.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor // Lombok을 사용하여 JwtTokenProvider를 주입받습니다.
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private final JwtTokenProvider tokenProvider;

  // JWT 토큰이 HTTP 헤더에서 "Bearer " 접두사와 함께 전달되므로 이를 파싱하는 함수를 정의합니다.
  public static final String AUTHORIZATION_HEADER = "Authorization";
  public static final String BEARER_PREFIX = "Bearer ";

  /**
   * HTTP 요청당 한 번만 실행되는 필터 로직입니다.
   */
  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {

    try {
      // 1. 요청 헤더에서 JWT 토큰을 추출합니다.
      String jwt = getJwtFromRequest(request);

      // 2. 토큰이 유효한지 검증하고, 유효할 경우 인증을 설정합니다.
      if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {

        // 3. 토큰에서 사용자 정보(Authentication 객체)를 가져옵니다.
        Authentication authentication = tokenProvider.getAuthentication(jwt);

        // 4. Spring Security Context에 인증 정보를 설정합니다.
        // 이 시점 이후부터 @AuthenticationPrincipal을 통해 사용자 정보에 접근 가능합니다.
        SecurityContextHolder.getContext().setAuthentication(authentication);
      }
    } catch (Exception ex) {
      // MalformedJwtException 등을 포함하여 토큰 관련 오류는 여기에 로깅됩니다.
      log.error("JWT 인증 필터에서 사용자 인증을 설정할 수 없습니다.", ex);
    }

    // 5. 다음 필터 또는 서블릿으로 요청을 전달합니다.
    filterChain.doFilter(request, response);
  }

  /**
   * 요청 헤더에서 JWT 토큰을 추출하는 헬퍼 메서드입니다.
   */
  private String getJwtFromRequest(HttpServletRequest request) {
    String bearerToken = request.getHeader(AUTHORIZATION_HEADER);
    // 토큰이 존재하고, "Bearer " 접두사로 시작하는지 확인
    if (StringUtils.hasText(bearerToken) && bearerToken.startsWith(BEARER_PREFIX)) {
      // "Bearer " (7글자)를 제외한 나머지 문자열, 즉 순수 토큰 부분을 반환
      // **핵심 수정: 추출된 토큰 문자열의 앞뒤 공백을 제거(.trim())하여 오류를 방지합니다.**
      return bearerToken.substring(BEARER_PREFIX.length()).trim();
    }
    return null;
  }
}