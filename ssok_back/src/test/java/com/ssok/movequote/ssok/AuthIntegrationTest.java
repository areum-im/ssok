package com.ssok.movequote.ssok;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.domain.User.Role;
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder; // 👈 import 추가

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

public class AuthIntegrationTest extends BaseIntegrationTest {

  // 테스트 환경에서 UserRepository에 접근하여 테스트 유저를 생성합니다.
  @Autowired
  private UserRepository userRepository;

  // 💡 추가: PasswordEncoder를 주입받습니다.
  @Autowired
  private PasswordEncoder passwordEncoder;

  private User testUser;
  private User testVendor;
  private String userToken;
  private String vendorToken;

  @BeforeEach
  void setUp() {
    // 매 테스트 시작 전 DB를 초기화합니다.
    userRepository.deleteAll();

    // 💡 수정: 비밀번호 "1234"를 BCrypt로 실제로 인코딩합니다.
    String encodedPassword = passwordEncoder.encode("1234");

    // 1. 일반 사용자(USER) 및 파트너(VENDOR) 객체를 생성합니다.
    testUser = userRepository.save(User.builder()
        .email("user@test.com")
        .password(encodedPassword) // 👈 인코딩된 비밀번호 사용
        .name("일반사용자")
        .role(Role.USER)
        .build());

    testVendor = userRepository.save(User.builder()
        .email("vendor@test.com")
        .password(encodedPassword) // 👈 인코딩된 비밀번호 사용
        .name("파트너업체")
        .role(Role.VENDOR)
        .companyName("테스트상사")
        .build());

    // 2. JWT 토큰을 미리 생성합니다.
    testTokenProvider.init();
    userToken = testTokenProvider.createToken(testUser);
    vendorToken = testTokenProvider.createToken(testVendor);
  }

  // =======================================================
  // 1. Public Access & Login Test
  // =======================================================

  @Test
  @DisplayName("[Public] 로그인 API는 인증 없이 접근 가능해야 한다.")
  void testLoginApiIsPublic() throws Exception {
    // LoginRequest를 생성하고 평문 비밀번호 "1234"를 사용합니다.
    UserLoginRequest loginRequest = new UserLoginRequest();
    loginRequest.setEmail("user@test.com");
    loginRequest.setPassword("1234"); // 👈 평문 비밀번호가 저장된 인코딩된 비밀번호와 비교됩니다.

    mockMvc.perform(post("/api/v1/users/login")
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsString(loginRequest)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.token").exists());
  }
  // =======================================================
  // 2. Authentication Test (인증 테스트: JWT 유효성)
  // =======================================================

  @Test
  @DisplayName("[Auth] 유효한 JWT 토큰으로 인증이 필요한 API에 접근 성공해야 한다.")
  void testAuthenticatedAccessSuccess() throws Exception {
    // '/api/v1/layouts'는 .anyRequest().authenticated()에 해당합니다.

    mockMvc.perform(get("/api/v1/layouts")
            .header("Authorization", "Bearer " + userToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").isArray()); // Layout 목록이 배열로 반환됨을 기대
  }

  @Test
  @DisplayName("[Auth] 토큰 없이 인증 필요한 API에 접근 시 401 Unathorized 응답을 받아야 한다.")
  void testUnauthenticatedAccessFails() throws Exception {
    mockMvc.perform(get("/api/v1/layouts"))
        .andExpect(status().isUnauthorized()); // JWT 토큰이 없으므로 401
  }

  @Test
  @DisplayName("[Auth] 유효하지 않은 토큰으로 접근 시 401 Unathorized 응답을 받아야 한다.")
  void testInvalidTokenAccessFails() throws Exception {
    mockMvc.perform(get("/api/v1/layouts")
            .header("Authorization", "Bearer " + "invalid.token.string"))
        .andExpect(status().isUnauthorized());
  }

  // =======================================================
  // 3. Authorization Test (권한 테스트: Role 기반)
  // =======================================================

  @Test
  @DisplayName("[AuthZ] 파트너(VENDOR) 권한으로 전용 API 접근 시 200 OK로 성공해야 한다.")
  void testVendorRoleAccessSuccess() throws Exception {
    // '/api/v1/vendors/estimates'는 .hasRole("VENDOR")가 필요합니다.

    mockMvc.perform(get("/api/v1/vendors/estimates")
            .header("Authorization", "Bearer " + vendorToken))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$").isArray()); // 견적 목록이 배열로 반환됨을 기대
  }

  @Test
  @DisplayName("[AuthZ] 일반 사용자(USER) 권한으로 VENDOR 전용 API 접근 시 403 Forbidden을 받아야 한다.")
  void testUserRoleAccessToVendorApiFails() throws Exception {
    // userToken은 Role.USER 권한만 가지고 있습니다.

    mockMvc.perform(get("/api/v1/vendors/estimates")
            .header("Authorization", "Bearer " + userToken))
        .andExpect(status().isForbidden()); // 권한 부족으로 403
  }
}