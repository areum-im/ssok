package com.ssok.movequote.ssok.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.dto.UserLoginRequest;
import com.ssok.movequote.ssok.dto.UserLoginResponse;
import com.ssok.movequote.ssok.dto.UserSignUpRequest;
import com.ssok.movequote.ssok.dto.UserUpdateRequest;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import com.ssok.movequote.ssok.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

  private static final Logger log = LoggerFactory.getLogger(UserService.class);

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final PartnerRepository partnerRepository;
  // private final JwtTokenProvider jwtTokenProvider; // 👈 삭제: 로그인 로직을 UserController로 이동하며 사용되지 않음

  /**
   * 회원가입 로직 (변경 없음)
   */
  @Transactional
  public User signUp(UserSignUpRequest request) {
    // 1. 이메일 중복 확인
    if (userRepository.findByEmail(request.getEmail()).isPresent()) {
      throw new IllegalArgumentException("이미 존재하는 이메일입니다: " + request.getEmail());
    }

    // 2. 비밀번호 암호화
    String encodedPassword = passwordEncoder.encode(request.getPassword());

    // 3. User 객체 생성
    User user = User.builder()
        .email(request.getEmail())
        .password(encodedPassword)
        .name(request.getName())
        .nickname(request.getNickname())
        .contact(request.getContact())
        .role(User.Role.valueOf(request.getRole().toUpperCase()))
        .companyName(request.getCompanyName())
        .businessRegistrationNumber(request.getBusinessRegistrationNumber())
        .businessLicenseUrl(request.getBusinessLicenseUrl())
        .serviceAreas(request.getServiceAreas() != null ?
            Arrays.asList(request.getServiceAreas().split(",")) : null)
        .build();

    // 4. DB에 저장 후 반환
    User savedUser = userRepository.save(user);

    // [DEBUG] Log the roles to check the condition
    log.info("Request Role: {}", request.getRole());
    log.info("Saved User Role: {}", savedUser.getRole());

    // 5. 역할이 VENDOR인 경우, Partner 객체도 생성 및 저장
    if (savedUser.getRole() == User.Role.VENDOR) {
      log.info("Creating Partner for VENDOR user: userId={}, companyName={}, serviceAreas={}",
          savedUser.getId(), savedUser.getCompanyName(), savedUser.getServiceAreas());

      Partner partner = Partner.builder()
          .id(savedUser.getId()) // User의 ID를 Partner의 ID로 사용
          .name(savedUser.getCompanyName()) // 상호명을 파트너 이름으로 사용
          .category("포장이사") // 기본 카테고리 설정 (필요시 프론트엔드에서 입력받도록 확장)
          .region(savedUser.getServiceAreas() != null && !savedUser.getServiceAreas().isEmpty() ? savedUser.getServiceAreas().get(0) : "서울") // 첫 번째 서비스 지역을 대표 지역으로 설정
          .rating(0.0) // 초기 평점 0
          .reviewCount(0L) // 초기 리뷰 수 0
          .profileImageUrl(savedUser.getProfileImageUrl()) // 사용자 프로필 이미지 URL 사용
          .description("새로운 파트너입니다.") // 기본 설명
          .services(new ArrayList<>()) // 빈 서비스 목록으로 초기화
          .isVerified(false) // 검증되지 않은 상태로 초기화
          .isActive(true) // 활성화 상태로 설정
          .createdAt(LocalDateTime.now()) // 생성일시 추가
          .build();

      log.info("Partner object created: id={}, name={}, category={}, region={}, isActive={}",
          partner.getId(), partner.getName(), partner.getCategory(), partner.getRegion(), partner.isActive());

      try {
        log.info(">> [DEBUG] Saving Partner object. createdAt: {}", partner.getCreatedAt()); // 저장 직전 로그 추가
        Partner savedPartner = partnerRepository.save(partner);
        log.info("Partner saved successfully: id={}, isActive={}", savedPartner.getId(), savedPartner.isActive());
      } catch (Exception e) {
        log.error("Error saving Partner: ", e);
        throw new RuntimeException("파트너 정보 저장에 실패했습니다.", e);
      }
    }

    return savedUser;
  }

  /**
   * 로그인 로직 (제거: 이제 UserController의 AuthenticationManager가 처리)
   * 이 메서드는 더 이상 호출되지 않으므로 제거하거나 빈 상태로 유지해도 무방합니다.
   * **테스트의 호환성을 위해 DTO 반환 형식만 맞춘 빈 로직으로 변경했습니다.**
   */
  @Transactional(readOnly = true)
  // 💡 변경: UserController에서 직접 인증을 처리하므로, UserService의 로그인 로직을 제거하고
  // 만약 테스트가 이 메서드를 호출한다면 예외를 발생시키도록 변경하는 것이 더 명확합니다.
  public UserLoginResponse login(UserLoginRequest request) {
    // 💡 이 메서드는 더 이상 사용하지 않으므로, 호출되면 안됨을 명시하는 예외를 던지는 것이 좋습니다.
    // 또는, 테스트 환경에서 호출되지 않도록 테스트 코드를 수정해야 합니다.
    throw new UnsupportedOperationException("로그인 로직은 UserController의 AuthenticationManager로 이동되었습니다.");
  }
  @Transactional
  public User updateUser(String userId, UserUpdateRequest request){
    // 1. 사용자 ID로 User 객체 조회 (없으면 예외 발생)
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다: " + userId));

    // 2. 공통 필드 업데이트 (null/빈 값이 아닌 경우에만 업데이트)
    if (request.getName() != null && !request.getName().isBlank()) {
      user.setName(request.getName());
    }
    if (request.getNickname() != null && !request.getNickname().isBlank()) {
      user.setNickname(request.getNickname());
    }
    if (request.getContact() != null && !request.getContact().isBlank()) {
      user.setContact(request.getContact());
    }
    if (request.getProfileImageUrl() != null && !request.getProfileImageUrl().isBlank()) {
      user.setProfileImageUrl(request.getProfileImageUrl());
    }

    // 3. 새로운 비밀번호가 있다면 암호화하여 업데이트
    if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
      // 참고: 비밀번호 유효성 검증(길이 등)은 DTO의 @Size 등으로 처리할 수 있습니다.
      String encodedPassword = passwordEncoder.encode(request.getNewPassword());
      user.setPassword(encodedPassword);
    }

    // 4. 파트너 전용 정보 업데이트 (role이 VENDOR이고 해당 필드가 요청에 포함된 경우)
    if (user.getRole() == User.Role.VENDOR) {
      log.info("VENDOR 사용자 정보 업데이트 시작: userId={}, companyName={}", userId, request.getCompanyName());

      if (request.getCompanyName() != null) user.setCompanyName(request.getCompanyName());
      if (request.getBusinessRegistrationNumber() != null) user.setBusinessRegistrationNumber(request.getBusinessRegistrationNumber());
      if (request.getBusinessLicenseUrl() != null) user.setBusinessLicenseUrl(request.getBusinessLicenseUrl());
      if (request.getLongDescription() != null) user.setLongDescription(request.getLongDescription());
      if (request.getWorkingHours() != null) user.setWorkingHours(request.getWorkingHours());
      if (request.getServiceArea() != null) user.setServiceArea(request.getServiceArea());
      if (request.getExperience() != null) user.setExperience(request.getExperience());
      if (request.getTeamSize() != null) user.setTeamSize(request.getTeamSize());
      if (request.getInsurance() != null) user.setInsurance(request.getInsurance());

      // 서비스 지역 처리 (문자열 -> List<String>)
      if (request.getServiceAreas() != null) {
        List<String> areas = Arrays.asList(request.getServiceAreas().split(","));
        user.setServiceAreas(areas);
      }

      // 💡 Partner 엔티티도 함께 업데이트 (partners 컬렉션 동기화)
      log.info("Partner 엔티티 조회 시도: userId={}", userId);
      java.util.Optional<Partner> partnerOpt = partnerRepository.findById(userId);

      if (partnerOpt.isPresent()) {
        Partner partner = partnerOpt.get();
        log.info("Partner 엔티티 발견: partnerId={}, 기존 name={}", partner.getId(), partner.getName());

        if (request.getCompanyName() != null) {
          partner.setName(request.getCompanyName());
          log.info("Partner name 업데이트: {} -> {}", partner.getName(), request.getCompanyName());
        }
        if (request.getProfileImageUrl() != null && !request.getProfileImageUrl().isBlank()) {
          partner.setProfileImageUrl(request.getProfileImageUrl());
          log.info("Partner profileImageUrl 업데이트: {}", request.getProfileImageUrl());
        }
        if (request.getLongDescription() != null) {
          partner.setLongDescription(request.getLongDescription());
          // 💡 상세 소개글(longDescription)이 변경되면, 한줄 소개(description)도 자동으로 업데이트 (최대 50자 미리보기)
          String preview = request.getLongDescription();
          if (preview.length() > 50) {
            preview = preview.substring(0, 50) + "...";
          }
          partner.setDescription(preview);
          log.info("Partner description 자동 업데이트: {}", preview);
        }
        if (request.getWorkingHours() != null) partner.setWorkingHours(request.getWorkingHours());
        if (request.getContact() != null) {
          partner.setContact(request.getContact()); // 연락처 동기화
          log.info("Partner contact 동기화: {}", request.getContact());
        }
        if (request.getServiceArea() != null) {
          partner.setServiceArea(request.getServiceArea());
          // 💡 서비스 지역(serviceArea) 변경 시, 검색용 지역(region) 필드도 동기화
          // 기존에는 시/도만 저장했으나, 이제 검색 로직이 regex로 변경되므로 전체 주소(시/도 + 구/군)를 저장합니다.
          String region = request.getServiceArea();
          partner.setRegion(region);
          log.info("Partner region 동기화: {} -> {}", partner.getRegion(), region);
        }
        if (request.getExperience() != null) partner.setExperience(request.getExperience());
        if (request.getTeamSize() != null) partner.setTeamSize(request.getTeamSize());
        if (request.getInsurance() != null) partner.setInsurance(request.getInsurance());
        if (request.getBusinessRegistrationNumber() != null) partner.setBusinessNumber(request.getBusinessRegistrationNumber());

        Partner savedPartner = partnerRepository.save(partner);
        log.info("✅ Partner 엔티티 동기화 완료: partnerId={}, name={}", savedPartner.getId(), savedPartner.getName());
      } else {
        log.warn("⚠️ Partner 엔티티를 찾을 수 없습니다: userId={}", userId);
      }
    }

    // 5. DB에 저장 (더티 체킹에 의해 자동 업데이트되지만, 명시적으로 save를 호출)
        return userRepository.save(user);
      }
    
      /**
       * 💡 [4단계] 사용자 ID로 사용자 닉네임을 조회합니다.
       * 리뷰 작성자 표시용으로 닉네임을 사용합니다.
       * @param userId 사용자 ID
       * @return 사용자 닉네임 (닉네임이 없으면 이름 반환)
       * @throws IllegalArgumentException 사용자를 찾을 수 없을 경우
       */
      @Transactional(readOnly = true)
      public String getUserNameById(String userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다: " + userId));
        // 닉네임이 있으면 닉네임, 없으면 이름 반환
        return (user.getNickname() != null && !user.getNickname().isBlank())
            ? user.getNickname()
            : user.getName();
      }

      /**
       * 프로필 이미지를 업로드하고 사용자 정보에 반영합니다.
       * @param userId 사용자 ID
       * @param file 업로드할 이미지 파일
       * @return 업로드된 이미지의 URL
       * @throws IOException 파일 처리 중 오류 발생 시
       */
      @Transactional
      public String uploadProfileImage(String userId, MultipartFile file) throws IOException {
          // 1. 파일 유효성 검사 (ReviewController에서 복사)
          if (file.isEmpty()) {
              throw new IllegalArgumentException("파일이 비어있습니다.");
          }
          if (file.getSize() > 5 * 1024 * 1024) { // 5MB 제한
              throw new IllegalArgumentException("파일 크기는 5MB 이하여야 합니다.");
          }
          String contentType = file.getContentType();
          if (contentType == null || !contentType.startsWith("image/")) {
              throw new IllegalArgumentException("이미지 파일만 업로드 가능합니다.");
          }

          // 2. 파일 저장 (ReviewController에서 복사)
          String originalFilename = file.getOriginalFilename();
          String extension = originalFilename != null && originalFilename.contains(".")
              ? originalFilename.substring(originalFilename.lastIndexOf("."))
              : "";
          String filename = UUID.randomUUID().toString() + extension;

          Path uploadPath = Paths.get("uploads"); // 프로젝트 루트의 uploads 폴더
          if (!Files.exists(uploadPath)) {
              Files.createDirectories(uploadPath);
          }

          Path filePath = uploadPath.resolve(filename);
          Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

          // 3. DB에 profileImageUrl 업데이트
          User user = userRepository.findById(userId)
              .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다: " + userId));
          
          String imageUrl = "http://localhost:8080/uploads/" + filename; // TODO: 실제 배포 환경에 맞게 URL 변경 필요
          user.setProfileImageUrl(imageUrl);
          userRepository.save(user); // 변경된 User 객체 저장

          return imageUrl;
      }

  /**
   * 사용자 계정을 삭제합니다.
   * @param userId 삭제할 사용자의 ID
   * @throws IllegalArgumentException 사용자를 찾을 수 없을 경우
   */
  @Transactional
  public void deleteUser(String userId) {
    // 1. 사용자 ID로 User 객체 조회 (없으면 예외 발생)
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다: " + userId));

    // 2. 사용자 삭제
    userRepository.delete(user);
    log.info("사용자 계정이 삭제되었습니다. User ID: {}", userId);

    // TODO: 연관된 데이터 (예: 레이아웃, 견적 요청 등) 처리 로직 추가 (선택적)
    // 현재는 사용자만 삭제하며, 다른 엔티티와의 CASCADE 설정에 따라 자동으로 삭제될 수도 있습니다.
  }
}