package com.ssok.movequote.ssok.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 정적 리소스(이미지 파일 등) 접근 설정
 * 업로드된 파일을 HTTP URL로 접근할 수 있도록 합니다.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

  @Override
  public void addResourceHandlers(ResourceHandlerRegistry registry) {
    // /uploads/** URL 요청을 파일 시스템의 uploads/ 폴더로 매핑
    registry.addResourceHandler("/uploads/**")
        .addResourceLocations("file:uploads/");
  }
}