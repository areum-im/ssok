package com.ssok.movequote.ssok.security.oauth2;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.security.oauth2.user.OAuth2UserInfo;
import com.ssok.movequote.ssok.security.oauth2.user.OAuth2UserInfoFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest oAuth2UserRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(oAuth2UserRequest);

        try {
            return processOAuth2User(oAuth2UserRequest, oAuth2User);
        } catch (AuthenticationException ex) {
            throw ex;
        } catch (Exception ex) {
            // Throwing an instance of AuthenticationException will trigger the
            // OAuth2AuthenticationFailureHandler
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest oAuth2UserRequest, OAuth2User oAuth2User) {
        String registrationId = oAuth2UserRequest.getClientRegistration().getRegistrationId();
        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(
                registrationId,
                oAuth2User.getAttributes());

        if (!StringUtils.hasText(oAuth2UserInfo.getEmail())) {
            throw new OAuth2AuthenticationException("Email not found from OAuth2 provider");
        }

        // ✅ Provider와 ProviderId로 먼저 조회
        Optional<User> userOptional = userRepository.findByProviderAndProviderId(
                registrationId,
                oAuth2UserInfo.getId()
        );

        User user;
        if (userOptional.isPresent()) {
            // 기존 OAuth2 사용자 - 프로필 업데이트
            user = userOptional.get();
            user = updateExistingUser(user, oAuth2UserInfo);
            log.info("Existing OAuth2 user logged in: email={}, provider={}", user.getEmail(), registrationId);
        } else {
            // 이메일로 조회 (기존 local 계정과 연동 가능)
            Optional<User> emailUser = userRepository.findByEmail(oAuth2UserInfo.getEmail());
            if (emailUser.isPresent()) {
                // 기존 local 계정에 OAuth2 정보 추가
                user = emailUser.get();
                user.setProvider(registrationId);
                user.setProviderId(oAuth2UserInfo.getId());
                user = userRepository.save(user);
                log.info("Linked OAuth2 to existing account: email={}, provider={}", user.getEmail(), registrationId);
            } else {
                // 완전히 새로운 사용자 등록
                user = registerNewUser(oAuth2UserRequest, oAuth2UserInfo);
                log.info("New OAuth2 user registered: email={}, provider={}", user.getEmail(), registrationId);
            }
        }

        return oAuth2User; // We return the original OAuth2User, but we've ensured our DB is in sync
    }

    private User registerNewUser(OAuth2UserRequest oAuth2UserRequest, OAuth2UserInfo oAuth2UserInfo) {
        String registrationId = oAuth2UserRequest.getClientRegistration().getRegistrationId();
        
        User user = User.builder()
                .email(oAuth2UserInfo.getEmail())
                .name(oAuth2UserInfo.getName())
                .nickname(oAuth2UserInfo.getName()) // Use name as nickname initially
                .profileImageUrl(oAuth2UserInfo.getImageUrl())
                .role(User.Role.USER)
                .provider(registrationId)  // ✅ OAuth2 Provider 저장
                .providerId(oAuth2UserInfo.getId())  // ✅ Provider의 고유 ID 저장
                .build();

        return userRepository.save(user);
    }

    private User updateExistingUser(User existingUser, OAuth2UserInfo oAuth2UserInfo) {
        // ✅ 프로필 정보 업데이트 활성화
        boolean updated = false;
        
        // 이름 업데이트 (변경된 경우만)
        if (oAuth2UserInfo.getName() != null && !oAuth2UserInfo.getName().equals(existingUser.getName())) {
            existingUser.setName(oAuth2UserInfo.getName());
            updated = true;
        }
        
        // 프로필 이미지 업데이트
        if (oAuth2UserInfo.getImageUrl() != null && !oAuth2UserInfo.getImageUrl().equals(existingUser.getProfileImageUrl())) {
            existingUser.setProfileImageUrl(oAuth2UserInfo.getImageUrl());
            updated = true;
        }
        
        return updated ? userRepository.save(existingUser) : existingUser;
    }
}
