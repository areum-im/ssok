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
import org.springframework.http.HttpMethod;

import com.ssok.movequote.ssok.security.oauth2.CustomOAuth2UserService;
import com.ssok.movequote.ssok.security.oauth2.OAuth2LoginSuccessHandler;

import lombok.RequiredArgsConstructor;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

  private final JwtAuthenticationFilter jwtAuthenticationFilter;
  private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
  private final CustomOAuth2UserService customOAuth2UserService;
  private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;

  @Bean
  public AuthenticationManager authenticationManager(AuthenticationConfiguration authenticationConfiguration)
      throws Exception {
    return authenticationConfiguration.getAuthenticationManager();
  }

  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://127.0.0.1:3000"));
    configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
    configuration.setAllowedHeaders(Arrays.asList("*"));
    configuration.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
  }

  @Bean
  public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors(Customizer.withDefaults())
        .csrf(AbstractHttpConfigurer::disable)
        .formLogin(AbstractHttpConfigurer::disable)
        .httpBasic(AbstractHttpConfigurer::disable)
        .oauth2Login(oauth2 -> oauth2
            .userInfoEndpoint(userInfo -> userInfo
                .userService(customOAuth2UserService))
            .successHandler(oAuth2LoginSuccessHandler))
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .exceptionHandling(handling -> handling
            .authenticationEntryPoint(jwtAuthenticationEntryPoint))

        // 요청별 접근 권한 설정
        .authorizeHttpRequests(authorize -> authorize

            // 💡 CORS Preflight (OPTIONS) 요청은 모든 경로에서 인증 없이 허용
            .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

            // Public 경로: 회원가입, 로그인 등 인증 없이 접근 가능
            .requestMatchers("/error").permitAll()
            .requestMatchers("/api/v1/users/signup", "/api/v1/users/login", "/api/public/**", "/swagger-ui/**",
                "/v3/api-docs/**")
            .permitAll()

            // 💡 [AI 파노라마 추가] 비회원도 AI 파노라마 업로드 가능 (POST만)
            .requestMatchers(HttpMethod.POST, "/api/v1/layouts/upload").permitAll()

            // 💡 [이미지 업로드 추가] 이미지 업로드 엔드포인트 허용
            .requestMatchers(HttpMethod.POST, "/api/v1/reviews/upload-image").permitAll()
            .requestMatchers(HttpMethod.POST, "/api/v1/estimates/upload-completion-photo").permitAll()

            // 💡 [리뷰 추가] 리뷰 조회는 인증 없이 가능 (GET만)
            .requestMatchers(HttpMethod.GET, "/api/v1/reviews/**").permitAll()

            // 💡 [파트너 추가] 파트너 목록/상세 조회는 인증 없이 가능 (GET만)
            .requestMatchers(HttpMethod.GET, "/api/v1/partners/**").permitAll()

            // 💡 [이미지 업로드 추가] 업로드된 이미지 파일 접근 허용
            .requestMatchers("/uploads/**").permitAll()

            // 💡 [포트폴리오 통계] 포트폴리오 조회수 및 좋아요는 인증 없이 가능
            .requestMatchers(HttpMethod.POST, "/api/v1/vendors/portfolios/*/views").permitAll()
            .requestMatchers(HttpMethod.POST, "/api/v1/vendors/portfolios/*/likes").permitAll()

            // 파트너(VENDOR) 전용 경로: ROLE_VENDOR 권한만 허용
            .requestMatchers("/api/v1/vendors/**").hasRole("VENDOR")

            // 기타 모든 요청은 인증(JWT 검증)을 요구합니다.
            .anyRequest().authenticated()

        );

    http.addFilterBefore(
        jwtAuthenticationFilter,
        UsernamePasswordAuthenticationFilter.class);

    return http.build();
  }
}