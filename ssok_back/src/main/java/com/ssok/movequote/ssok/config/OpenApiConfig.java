package com.ssok.movequote.ssok.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI openAPI() {
    // 1. JWT Security Scheme 정의
    // HTTP 헤더의 Authorization: Bearer <token> 형식을 Swagger UI에 알려줍니다.
    String jwtSchemeName = "jwtAuth";
    SecurityRequirement securityRequirement = new SecurityRequirement().addList(jwtSchemeName);
    Components components = new Components()
        .addSecuritySchemes(jwtSchemeName, new SecurityScheme()
            .name(jwtSchemeName)
            .type(SecurityScheme.Type.HTTP) // HTTP 인증 방식
            .scheme("bearer") // Bearer 스킴 사용
            .bearerFormat("JWT")); // 포맷은 JWT

    // 2. API 정보 설정
    Info info = new Info()
        .title("이사견적 3D 배치 서비스 API")
        .version("v1.0.0")
        .description("SSOK 프로젝트의 핵심 백엔드 API 명세서입니다.\n" +
            "인증이 필요한 API를 호출하기 전에 'Authorize' 버튼을 눌러 JWT 토큰을 입력해야 합니다.");

    // 3. 설정 적용
    return new OpenAPI()
        .info(info) // API 기본 정보
        .addSecurityItem(securityRequirement) // 기본 인증 방식으로 JWT를 설정
        .components(components); // 정의된 JWT Scheme 등록
  }
}