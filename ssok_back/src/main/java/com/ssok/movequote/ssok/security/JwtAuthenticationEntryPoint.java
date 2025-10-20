package com.ssok.movequote.ssok.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@Slf4j
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

  @Override
  public void commence(HttpServletRequest request,
                       HttpServletResponse response,
                       AuthenticationException authException) throws IOException {

    // 미인증(Unauthorized) 에러 발생 시 호출되며, 401 응답을 클라이언트에게 보냅니다.
    log.error("미인증 오류: {} - 요청 URI: {}", authException.getMessage(), request.getRequestURI());

    // 401 Unauthorized 상태 코드를 반환하도록 응답을 설정합니다.
    response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized: Authentication Failed");
  }
}