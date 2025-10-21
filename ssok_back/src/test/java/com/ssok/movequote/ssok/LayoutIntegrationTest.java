package com.ssok.movequote.ssok;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.domain.User.Role;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.util.TestTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


// BaseIntegrationTest에 정의된 Testcontainers 및 MockMvc 설정 사용 가정
public class LayoutIntegrationTest extends BaseIntegrationTest {

  @Autowired
  private UserRepository userRepository;
  @Autowired
  private LayoutRepository layoutRepository;
  @Autowired
  private PasswordEncoder passwordEncoder;
  @Autowired
  private TestTokenProvider testTokenProvider;
  @Autowired
  private MockMvc mockMvc;
  @Autowired
  private ObjectMapper objectMapper;

  private User userA; // Layout 소유자
  private User userB; // 접근 시도하는 타인
  private String userAToken;
  private String userBToken;
  private Layout existingLayoutA; // User A가 미리 생성한 Layout

  // =======================================================
  // 0. Setup
  // =======================================================

  @BeforeEach
  void setUp() {
    // 테스트 간 독립성을 위해 DB 초기화 (BaseIntegrationTest에서 @Transactional이 처리하거나 별도 로직 필요)
    userRepository.deleteAll();
    layoutRepository.deleteAll();

    // 1. 테스트 사용자 A와 B 생성 및 토큰 발급
    userA = setupUser("userA@test.com", "passA", "User A", Role.USER);
    userB = setupUser("userB@test.com", "passB", "User B", Role.USER);
    userAToken = createToken(userA);
    userBToken = createToken(userB);

    // 2. User A를 위한 Layout 데이터 생성 (CRUD 테스트를 위해 미리 저장)
    existingLayoutA = createTestLayout(userA.getId(), "기존 레이아웃 A");
  }

  // 헬퍼 메서드: 테스트 사용자 생성 및 DB 저장
  private User setupUser(String email, String password, String name, Role role) {
    User user = User.builder()
        .email(email)
        .password(passwordEncoder.encode(password)) // @BeforeEach에서 PasswordEncoder 사용
        .name(name)
        .role(role)
        .build();
    return userRepository.save(user);
  }

  // 헬퍼 메서드: 테스트 레이아웃 생성 및 DB 저장
  private Layout createTestLayout(String userId, String name) {
    Layout layout = Layout.builder()
        .userId(userId)
        .name(name)
        .layoutData("{\"walls\": [], \"items\": []}")
        .description("Test Description")
        .build();
    return layoutRepository.save(layout);
  }

  // 헬퍼 메서드: 테스트용 JWT 토큰 생성
  private String createToken(User user) {
    return testTokenProvider.createToken(user);
  }

  // 헬퍼 메서드: Layout 저장 요청 DTO 생성
  private LayoutSaveRequest createLayoutRequest(String name) {
    LayoutSaveRequest request = new LayoutSaveRequest();
    request.setName(name);
    request.setLayoutData("{\"data\": \"new_layout_json\"}");
    request.setDescription("새로 저장하는 레이아웃입니다.");
    return request;
  }

  // =======================================================
  // 1. Layout 저장 (POST) 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/POST] 1.1. 유효한 데이터로 Layout 저장에 성공해야 한다. (201 Created)")
  void testSaveLayoutSuccess() throws Exception {
    String layoutName = "새로운 배치도";
    LayoutSaveRequest request = createLayoutRequest(layoutName);

    mockMvc.perform(post("/api/v1/layouts")
            .header("Authorization", "Bearer " + userAToken)
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isCreated()) // 🚨 수정: 200 OK -> 201 Created
        .andExpect(jsonPath("$.name").value(layoutName))
        .andExpect(jsonPath("$.userId").value(userA.getId()))
        .andExpect(jsonPath("$.id").exists());

    // DB에 실제로 저장되었는지 확인
    assertEquals(2, layoutRepository.count()); // 기존 1개 + 새로 1개
  }

  @Test
  @DisplayName("[Layout/POST] 1.2. 유효하지 않은 데이터로 저장 시 400 Bad Request를 받아야 한다.")
  void testSaveLayoutInvalidDataFails() throws Exception {
    LayoutSaveRequest invalidRequest = createLayoutRequest(""); // 이름 공백 (Validation 실패)

    mockMvc.perform(post("/api/v1/layouts")
            .header("Authorization", "Bearer " + userAToken)
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(invalidRequest)))
        .andExpect(status().isBadRequest()) // 400 Bad Request
        .andExpect(jsonPath("$.message").value("요청 데이터 유효성 검사 실패"));
  }

  @Test
  @DisplayName("[Layout/POST] 1.3. 인증 없이 접근 시 401 Unauthorized를 받아야 한다.")
  void testSaveLayoutNoAuthFails() throws Exception {
    LayoutSaveRequest request = createLayoutRequest("NoAuthTest");

    mockMvc.perform(post("/api/v1/layouts")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized()); // 401 Unauthorized
  }

  // =======================================================
  // 2. Layout 조회 (GET) 및 소유권 검증 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/GET] 2.1. 소유자는 자신의 모든 Layout 목록 조회에 성공해야 한다.")
  void testGetMyLayoutsSuccess() throws Exception {
    // User A가 레이아웃 하나를 더 저장
    createTestLayout(userA.getId(), "두 번째 레이아웃 A");

    mockMvc.perform(get("/api/v1/layouts")
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isOk()) // 200 OK
        .andExpect(jsonPath("$").isArray())
        .andExpect(jsonPath("$.length()").value(2)) // 2개
        .andExpect(jsonPath("$[0].userId").value(userA.getId()));
  }

  @Test
  @DisplayName("[Layout/GET] 2.2. 소유자는 자신의 특정 Layout 상세 조회에 성공해야 한다.")
  void testGetMyLayoutSuccess() throws Exception {
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isOk()) // 200 OK
        .andExpect(jsonPath("$.id").value(existingLayoutA.getId()))
        .andExpect(jsonPath("$.userId").value(userA.getId()));
  }

  @Test
  @DisplayName("[Layout/GET] 2.3. 타인은 다른 사람의 Layout 조회 시 403 FORBIDDEN을 받아야 한다.")
  void testGetOtherUsersLayoutFails() throws Exception {
    // User B가 User A의 Layout 조회를 시도
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userBToken))
        .andExpect(status().isForbidden()); // 403 Forbidden
  }

  @Test
  @DisplayName("[Layout/GET] 2.4. 존재하지 않는 Layout ID 조회 시 404 NOT FOUND를 받아야 한다.")
  void testGetNonExistentLayoutFails() throws Exception {
    String nonExistentId = "60c0f9a2d34a410b00c39f00"; // 존재하지 않는 ID

    mockMvc.perform(get("/api/v1/layouts/" + nonExistentId)
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNotFound()); // 404 Not Found
  }


  // =======================================================
  // 3. Layout 삭제 (DELETE) 및 소유권 검증 테스트
  // =======================================================

  @Test
  @DisplayName("[Layout/DELETE] 3.1. 소유자는 자신의 Layout 삭제에 성공해야 한다.")
  void testDeleteMyLayoutSuccess() throws Exception {
    // 삭제 요청
    mockMvc.perform(delete("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNoContent()); // 204 No Content

    // DB에서 실제로 삭제되었는지 확인 (404 Not Found 기대)
    mockMvc.perform(get("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNotFound());
  }

  @Test
  @DisplayName("[Layout/DELETE] 3.2. 타인은 다른 사람의 Layout 삭제 시 403 FORBIDDEN을 받아야 한다.")
  void testDeleteOtherUsersLayoutFails() throws Exception {
    long countBefore = layoutRepository.count();

    // User B가 User A의 Layout 삭제를 시도
    mockMvc.perform(delete("/api/v1/layouts/" + existingLayoutA.getId())
            .header("Authorization", "Bearer " + userBToken))
        .andExpect(status().isForbidden()); // 403 Forbidden

    // DB에 데이터가 남아있는지 확인
    long countAfter = layoutRepository.count();
    assertEquals(countBefore, countAfter); // 삭제되지 않았음을 검증
  }

  @Test
  @DisplayName("[Layout/DELETE] 3.3. 존재하지 않는 Layout ID 삭제 시 404 NOT FOUND를 받아야 한다.")
  void testDeleteNonExistentLayoutFails() throws Exception {
    String nonExistentId = "60c0f9a2d34a410b00c39f00";

    mockMvc.perform(delete("/api/v1/layouts/" + nonExistentId)
            .header("Authorization", "Bearer " + userAToken))
        .andExpect(status().isNotFound()); // 404 Not Found
  }
}