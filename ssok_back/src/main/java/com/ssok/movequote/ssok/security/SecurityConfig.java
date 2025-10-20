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

import lombok.RequiredArgsConstructor; // Lombok 사용

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor // Lombok: final 필드를 사용하는 생성자를 자동으로 생성하여 의존성을 주입합니다.
public class SecurityConfig {

  private final JwtAuthenticationFilter jwtAuthenticationFilter;
  // JwtAuthenticationFilter가 이 클래스의 생성자를 통해 자동으로 주입됩니다.

  /**
   * 1. 비밀번호 인코더 설정: 안전한 패스워드 저장을 위해 BCryptPasswordEncoder를 사용합니다.
   */
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  /**
   * 2. CORS 설정을 정의하는 Bean입니다. Next.js 개발 서버 접근을 허용합니다.
   */
  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();

    // Next.js 개발 주소(http://localhost:3000) 접근 허용
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://127.0.0.1:3000"));

    // 모든 HTTP Method 및 헤더 허용 (JWT 토큰 전달을 위해 중요)
    configuration.setAllowedMethods(Arrays.asList("*"));
    configuration.setAllowedHeaders(Arrays.asList("*"));

    // 인증 정보(JWT 토큰) 전달 허용
    configuration.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration); // 모든 경로에 CORS 설정 적용
    return source;
  }

  /**
   * 3. HTTP 보안 설정을 구성합니다. (CSRF/세션 비활성화, JWT 필터 등록)
   */
  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        // CORS 설정 활성화 및 적용
        .cors(Customizer.withDefaults())

        // CSRF 비활성화 (JWT 사용으로 STATELESS 상태이므로)
        .csrf(AbstractHttpConfigurer::disable)

        // 폼 로그인, HTTP 기본 인증 비활성화
        .formLogin(AbstractHttpConfigurer::disable)
        .httpBasic(AbstractHttpConfigurer::disable)

        // 세션 비활성화 (JWT 기반이므로 STATELESS 설정)
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

        // 요청별 접근 권한 설정
        .authorizeHttpRequests(authorize -> authorize
            // Public 경로: 회원가입, 로그인, 통계 등 인증 없이 접근 가능
            .requestMatchers("/api/v1/users/signup", "/api/v1/users/login", "/api/public/**").permitAll()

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