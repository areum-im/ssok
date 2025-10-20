package com.ssok.movequote.ssok;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.domain.User.Role;
import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest; // 🚨 사용자 파일명 반영
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

// BaseIntegrationTest에 정의된 Testcontainers 및 MockMvc 설정 사용
public class LayoutIntegrationTest extends BaseIntegrationTest {

  @Autowired
  private UserRepository userRepository;
  @Autowired
  private LayoutRepository layoutRepository; // LayoutRepository는 별도로 정의되어 있어야 함

  private User userA; // Layout 소유자
  private User userB; // 접근 시도하는 타인
  private String userAToken;
  private String userBToken;
  private Layout existingLayoutA; // User A가 미리 생성한 Layout

  // LayoutService와 LayoutController가 구현되었다고 가정합니다.

  @BeforeEach
  void setUp() {
    // 매 테스트 실행 전 DB 초기화 (Testcontainers 사용 시 필수)
    userRepository.deleteAll();
    layoutRepository.deleteAll();

    // 1. 테스트 사용자 A(소유자)와 B(타인) 생성
    userA = userRepository.save(User.builder().email("userA@test.com").password("hashed").name("UserA").role(Role.USER).build());
    userB = userRepository.save(User.builder().email("userB@test.com").password("hashed").name("UserB").role(Role.USER).build());

    // 2. JWT 토큰 발급
    testTokenProvider.init();
    userAToken = testTokenProvider.createToken(userA);
    userBToken = testTokenProvider.createToken(userB);

    // 3. User A가 미리 생성한 Layout 저장
    existingLayoutA = layoutRepository.save(Layout.builder()
        .userId(userA.getId()) // 소유자는 User A
        .name("A의 첫 번째 레이아웃")
        .layoutData("{\"items\": [\"chair\", \"table\"]}") // 더미 JSON 데이터
        .description("테스트용 설명")
        .build());
  }

  // =======================================================
  // 1. Layout 생성 (POST) 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/POST] 1.1. 인증된 사용자는 Layout 생성에 성공해야 한다. (201 Created)")
  void testCreateLayoutSuccess() throws Exception {
    LayoutSaveRequest request = new LayoutSaveRequest();
    request.setName("새로 만든 레이아웃");
    request.setLayoutData("{\"items\": [\"bed\"]}");
    request.setDescription("새 가구 배치");

    mockMvc.perform(post("/api/v1/layouts")
            .header("Authorization", "Bearer " + userAToken)
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isCreated()) // 201 Created
        .andExpect(jsonPath("$.userId").value(userA.getId())) // 소유주 검증
        .andExpect(jsonPath("$.name").value("새로 만든 레이아웃"));
  }

  @Test
  @DisplayName("[Layout/POST] 1.2. 비인증 사용자는 Layout 생성 시 401 Unauthorized를 받아야 한다.")
  void testCreateLayoutUnauthorized() throws Exception {
    LayoutSaveRequest request = new LayoutSaveRequest();
    request.setName("새로 만든 레이아웃");
    request.setLayoutData("{\"items\": [\"bed\"]}");

    mockMvc.perform(post("/api/v1/layouts")
            // Authorization 헤더 생략
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized()); // 401 Unauthorized
  }

  // =======================================================
  // 2. Layout 조회 (GET) 및 소유권 검증 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/GET-One] 2.1. 소유자는 자신의 Layout 조회에 성공해야 한다.")
  void testGetMyLayoutSuccess() throws Exception {
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(existingLayoutA.getId()))
        .andExpect(jsonPath("$.userId").value(userA.getId()));
  }

  @Test
  @DisplayName("[Layout/GET-One] 2.2. 타인은 다른 사람의 Layout 조회 시 404 NOT_FOUND를 받아야 한다.")
  void testGetOtherUsersLayoutFails() throws Exception {
    // User B가 User A의 Layout에 접근 시도
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userBToken))
        // (ID로 조회 후 소유권 검증 실패 시) 404가 데이터 노출을 막는 가장 안전한 방법
        .andExpect(status().isNotFound());
  }

  @Test
  @DisplayName("[Layout/GET-All] 2.3. 사용자는 자신의 Layout 목록만 조회해야 한다.")
  void testGetAllMyLayouts() throws Exception {
    // User B의 Layout 생성 (DB에 2개 존재: A의 1개, B의 1개)
    layoutRepository.save(Layout.builder().userId(userB.getId()).name("B의 레이아웃").layoutData("{}").build());

    // User A가 목록 조회 시, 결과는 1개만 반환되어야 함.
    mockMvc.perform(get("/api/v1/layouts")
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").isArray())
        .andExpect(jsonPath("$.length()").value(1)) // User A의 Layout만 조회
        .andExpect(jsonPath("$[0].userId").value(userA.getId()));
  }


  // =======================================================
  // 3. Layout 수정 (PUT/PATCH) 및 소유권 검증 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/PUT] 3.1. 소유자는 자신의 Layout 수정에 성공해야 한다.")
  void testUpdateMyLayoutSuccess() throws Exception {
    LayoutSaveRequest updateRequest = new LayoutSaveRequest();
    updateRequest.setName("수정된 제목입니다");
    updateRequest.setLayoutData("{\"new\": \"data\"}");
    updateRequest.setDescription("수정 완료");

    mockMvc.perform(put("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken)
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(updateRequest)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value("수정된 제목입니다"));
  }

  @Test
  @DisplayName("[Layout/PUT] 3.2. 타인은 다른 사람의 Layout 수정 시 403 FORBIDDEN을 받아야 한다.")
  void testUpdateOtherUsersLayoutFails() throws Exception {
    LayoutSaveRequest updateRequest = new LayoutSaveRequest();
    updateRequest.setName("악의적 수정");
    updateRequest.setLayoutData("{\"malicious\": \"data\"}");

    // User B가 User A의 Layout 수정을 시도
    mockMvc.perform(put("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userBToken)
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(updateRequest)))
        // 쓰기 작업 시 403 FORBIDDEN이 일반적
        .andExpect(status().isForbidden());
  }

  // =======================================================
  // 4. Layout 삭제 (DELETE) 및 소유권 검증 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/DELETE] 4.1. 소유자는 자신의 Layout 삭제에 성공해야 한다.")
  void testDeleteMyLayoutSuccess() throws Exception {
    mockMvc.perform(delete("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNoContent()); // 204 No Content

    // DB에서 실제로 삭제되었는지 확인
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNotFound());
  }

  @Test
  @DisplayName("[Layout/DELETE] 4.2. 타인은 다른 사람의 Layout 삭제 시 403 FORBIDDEN을 받아야 한다.")
  void testDeleteOtherUsersLayoutFails() throws Exception {
    long countBefore = layoutRepository.count();

    // User B가 User A의 Layout 삭제를 시도
    mockMvc.perform(delete("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userBToken))
        .andExpect(status().isForbidden());

    // DB에 데이터가 남아있는지 확인
    long countAfter = layoutRepository.count();
    // 🚨 이 assert는 DB 롤백이 되지 않는 경우를 대비한 검증. countBefore와 countAfter가 동일해야 함
    // assert countBefore == countAfter;

    // User A의 Layout이 실제로 삭제되지 않았는지 확인
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isOk());
  }
}