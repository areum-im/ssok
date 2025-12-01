// src/main/java/com/ssok/movequote.ssok.config/WebClientConfig.java

package com.ssok.movequote.ssok.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.concurrent.Executor;

@Configuration
public class WebClientConfig {

  @Value("${map.api.url}")
  private String mapBaseUrl;

  // 1. Fast API용 WebClient 빈 정의: AI 분석 요청을 위한 Python 서버와 통신
  @Bean(name = "fastApiWebClient")
  public WebClient fastApiWebClient(WebClient.Builder builder, @Value("${fastapi.url}") String fastApiBaseUrl) {
    return builder.baseUrl(fastApiBaseUrl).build();
  }

  // 2. 지도 API용 WebClient 빈 정의: 거리/시간 계산을 위한 외부 지도 서비스와 통신
  @Bean(name = "mapApiWebClient")
  public WebClient mapApiWebClient(WebClient.Builder builder) {
    // map.api.url은 @Value("${map.api.url}")를 통해 주입된 mapBaseUrl을 사용합니다.
    return builder.baseUrl(mapBaseUrl).build();
  }
  /**
   * 💡 외부 API 호출을 위한 I/O 전용 스레드 풀 정의 (유지)
   * EstimateRequestService의 CompletableFuture 병렬 처리에 사용됩니다.
   */
  @Bean(name = "apiThreadPoolExecutor")
  public Executor apiThreadPoolExecutor() {
    ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
    executor.setCorePoolSize(5); // 기본 스레드 수
    executor.setMaxPoolSize(10); // 최대 스레드 수
    executor.setQueueCapacity(25); // 큐 용량
    executor.setThreadNamePrefix("Api-Async-");
    executor.initialize();
    return executor;
  }
}