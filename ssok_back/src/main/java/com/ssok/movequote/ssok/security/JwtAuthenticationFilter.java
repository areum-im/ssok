package com.ssok.movequote.ssok.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpMethod; // 💡 필수 추가
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private final JwtTokenProvider tokenProvider;

  public static final String AUTHORIZATION_HEADER = "Authorization";
  public static final String BEARER_PREFIX = "Bearer ";

  // JWT 필터링에서 제외할 경로 목록 (permitAll() 목록과 일치)
  private static final String[] WHITE_LIST_URLS = {
      "/api/v1/users/signup",
      "/api/v1/users/login",
      "/api/public",
      "/swagger-ui",
      "/v3/api-docs"
  };

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {

    // 이 메서드 상단에 shouldNotFilter가 실행되어 true를 반환하면 doFilterInternal이 실행되지 않습니다.
    // shouldNotFilter가 false를 반환하여 이 코드가 실행될 때, 토큰이 없는 경우 인증은 설정되지 않습니다.

    try {
      String jwt = getJwtFromRequest(request);

      // 💡 디버깅: JWT 토큰 확인
      String requestURI = request.getRequestURI();
      if (requestURI.contains("/reviews/") && requestURI.contains("/reply")) {
        log.info("🔐 [JwtFilter] Review Reply 요청 감지");
        log.info("🔐 [JwtFilter] Request URI: {}", requestURI);
        log.info("🔐 [JwtFilter] JWT Token exists: {}", StringUtils.hasText(jwt));
      }

      // 토큰이 존재하고 유효한 경우에만 인증 설정
      if (StringUtils.hasText(jwt) && tokenProvider.validateToken(jwt)) {
        Authentication authentication = tokenProvider.getAuthentication(jwt);
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 💡 디버깅: 인증 설정 확인
        if (requestURI.contains("/reviews/") && requestURI.contains("/reply")) {
          log.info("🔐 [JwtFilter] Authentication set: {}", authentication.getName());
          log.info("🔐 [JwtFilter] Authorities: {}", authentication.getAuthorities());
        }
      } else if (requestURI.contains("/reviews/") && requestURI.contains("/reply")) {
        log.warn("🔐 [JwtFilter] JWT Token is invalid or missing for review reply request");
      }
    } catch (Exception ex) {
      log.error("JWT 인증 필터에서 사용자 인증을 설정할 수 없습니다.", ex);
    }

    filterChain.doFilter(request, response);
  }

  private String getJwtFromRequest(HttpServletRequest request) {
    String bearerToken = request.getHeader(AUTHORIZATION_HEADER);
    if (StringUtils.hasText(bearerToken) && bearerToken.startsWith(BEARER_PREFIX)) {
      return bearerToken.substring(BEARER_PREFIX.length()).trim();
    }
    return null;
  }

  /**
   * 💡 [핵심 수정] 필터링을 실행하지 않아야 하는 경로(White List)를 정의합니다.
   */
  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {

    // 1. OPTIONS 요청은 SecurityConfig에서 permitAll()이므로, 필터링을 무조건 건너뜁니다.
    if (HttpMethod.OPTIONS.matches(request.getMethod())) {
      return true;
    }

    String requestURI = request.getRequestURI();

    // Context Path 제거 (URI 매칭을 위해)
    String contextPath = request.getContextPath();
    if (requestURI.startsWith(contextPath) && contextPath.length() > 0) {
      requestURI = requestURI.substring(contextPath.length());
    }

    // 💡 요청 URI 정규화: 끝의 '/'를 제거하여 Trailing Slash 문제를 해결합니다.
    String normalizedURI = requestURI.endsWith("/") && requestURI.length() > 1
        ? requestURI.substring(0, requestURI.length() - 1)
        : requestURI;

    // 2. White List 경로 String 비교 (permitAll() 경로 처리)
    for (String path : WHITE_LIST_URLS) {
      // 정규화된 URI가 정확히 일치하거나 (예: /api/v1/users/signup)
      if (normalizedURI.equals(path)) {
        log.debug("JWT 필터 제외 경로(정확히 일치): {}", requestURI);
        return true;
      }

      // 와일드카드 경로인 경우 (예: /api/public/** -> /api/public/list 매칭)
      if (normalizedURI.startsWith(path + "/")) {
        log.debug("JWT 필터 제외 경로(프리픽스 매칭): {}", requestURI);
        return true;
      }
    }
    return false; // 필터 실행
  }
}