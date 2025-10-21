package com.ssok.movequote.ssok.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.authentication.AuthenticationManager;

import lombok.RequiredArgsConstructor;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

  private final JwtAuthenticationFilter jwtAuthenticationFilter;
  // 💡 추가: 미인증 접근 시 401 응답을 처리할 Entry Point 주입
  private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

  // AuthenticationManager Bean 정의
  @Bean
  public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration) throws Exception {
    return authenticationConfiguration.getAuthenticationManager();
  }

  // 비밀번호 암호화 Bean 정의
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  // CORS 설정 Bean 정의
  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    // CORS 설정 (로컬 환경에 맞춰 적절히 수정하세요)
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://127.0.0.1:3000"));
    configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(Arrays.asList("*"));
    configuration.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
  }

  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        // CORS 설정
        .cors(Customizer.withDefaults())

        // CSRF 비활성화 (JWT 사용으로 STATELESS 상태이므로)
        .csrf(AbstractHttpConfigurer::disable)

        // 폼 로그인, HTTP 기본 인증 비활성화
        .formLogin(AbstractHttpConfigurer::disable)
        .httpBasic(AbstractHttpConfigurer::disable)

        // 세션 비활성화 (JWT 기반이므로 STATELESS 설정)
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

        // 💡 핵심 수정: 예외 처리 설정 추가
        // 인증 실패 시 (401 Unauthorized) JwtAuthenticationEntryPoint를 사용하도록 지정합니다.
        .exceptionHandling(handling -> handling
            .authenticationEntryPoint(jwtAuthenticationEntryPoint)
        )

        // 요청별 접근 권한 설정
        .authorizeHttpRequests(authorize -> authorize
            // Public 경로: 회원가입, 로그인, 통계 등 인증 없이 접근 가능
            .requestMatchers("/api/v1/users/signup", "/api/v1/users/login", "/api/public/**","/swagger-ui/**","/v3/api-docs/**").permitAll()

            // 파트너(VENDOR) 전용 경로: ROLE_VENDOR 권한만 허용
            .requestMatchers("/api/v1/vendors/**") .hasRole("VENDOR")


            // 기타 모든 요청은 인증(JWT 검증)을 요구합니다.
            .anyRequest().authenticated()

        );

    // JWT 필터 등록: UsernamePasswordAuthenticationFilter 이전에 커스텀 필터 실행
    http.addFilterBefore(
        jwtAuthenticationFilter,
        UsernamePasswordAuthenticationFilter.class
    );


    return http.build();
  }
}