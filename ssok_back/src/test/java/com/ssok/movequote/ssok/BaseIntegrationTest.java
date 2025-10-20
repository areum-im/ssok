package com.ssok.movequote.ssok;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssok.movequote.ssok.util.TestTokenProvider;
import org.junit.jupiter.api.BeforeAll;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * 모든 통합 테스트가 상속받는 베이스 클래스입니다.
 * - Testcontainers를 사용하여 MongoDB 환경을 격리하여 제공합니다.
 * - MockMvc, ObjectMapper, TestTokenProvider를 주입하여 API 테스트에 필요한 환경을 설정합니다.
 */
@SpringBootTest
@AutoConfigureMockMvc // Controller 테스트를 위해 MockMvc 자동 구성
public abstract class BaseIntegrationTest {

  // 1. Testcontainers 설정
  // DockerHub에서 공식 MongoDB 이미지 사용
  private static final MongoDBContainer mongoDBContainer = new MongoDBContainer(
      DockerImageName.parse("mongo:latest"));

  @BeforeAll
  static void setup() {
    // 테스트 시작 전에 MongoDB 컨테이너를 시작합니다.
    mongoDBContainer.start();
  }

  // Spring Boot 애플리케이션에 동적으로 MongoDB 연결 정보를 주입합니다.
  @DynamicPropertySource
  static void setProperties(DynamicPropertyRegistry registry) {
    // Testcontainers가 띄운 MongoDB 컨테이너의 URI를 Spring 설정에 주입합니다.
    registry.add("spring.data.mongodb.uri", mongoDBContainer::getReplicaSetUrl);
  }

  // 2. 테스트에 필요한 주요 객체 주입

  // HTTP 요청을 시뮬레이션하는 객체
  @Autowired
  protected MockMvc mockMvc;

  // JSON 직렬화/역직렬화를 위한 객체
  @Autowired
  protected ObjectMapper objectMapper;

  // 테스트용 JWT 토큰을 생성하는 유틸리티
  @Autowired
  protected TestTokenProvider testTokenProvider;
}