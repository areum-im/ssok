package com.ssok.movequote.ssok.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry; // 💡 임포트 추가
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 정적 리소스(이미지 파일 등) 접근 설정 업로드된 파일을 HTTP URL로 접근할 수 있도록 합니다.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // /uploads/** URL 요청을 파일 시스템의 uploads/ 폴더로 매핑
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
    // ✨ Flutter 앱을 위한 CORS 정책 추가 ✨

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // 모든 API 경로 (예: /api/**)에 대해 CORS 설정 적용
                .allowedOrigins(
                        "http://localhost:3000", // 기존 Next.js (프론트엔드)
                        "http://localhost:8080", // Spring Boot Self-Call (개발 환경)

                        // --- Flutter 개발 환경 오리진 ---
                        "http://localhost:50000", // Flutter Web 빌드 시 기본 포트
                        "http://10.0.2.2:8080", // Android 에뮬레이터의 로컬호스트
                        "http://127.0.0.1:8080" // iOS 시뮬레이터 및 기타 로컬 테스트

                // [필수] 🚀 프로덕션 환경의 Flutter 앱 도메인 (HTTPS 사용 권장)
                // 예시: "https://your-flutter-app-domain.com"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS") // 허용할 HTTP 메서드
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

}
