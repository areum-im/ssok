package com.ssok.movequote.ssok.security.oauth2;

import com.ssok.movequote.ssok.domain.User;
import com.ssok.movequote.ssok.repository.UserRepository;
import com.ssok.movequote.ssok.security.JwtTokenProvider;
import com.ssok.movequote.ssok.security.oauth2.user.OAuth2UserInfo;
import com.ssok.movequote.ssok.security.oauth2.user.OAuth2UserInfoFactory;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;

    @Value("${app.oauth2.authorized-redirect-uri:http://localhost:3000/login/oauth2/code}")
    private String redirectUri;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        String targetUrl = determineTargetUrl(request, response, authentication);

        if (response.isCommitted()) {
            log.debug("Response has already been committed. Unable to redirect to " + targetUrl);
            return;
        }

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    protected String determineTargetUrl(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) {
        OAuth2AuthenticationToken authToken = (OAuth2AuthenticationToken) authentication;
        OAuth2User oAuth2User = authToken.getPrincipal();
        String registrationId = authToken.getAuthorizedClientRegistrationId();

        OAuth2UserInfo userInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(registrationId, oAuth2User.getAttributes());
        String email = userInfo.getEmail();

        // ✅ Provider와 ProviderId로 먼저 조회 (CustomOAuth2UserService와 동일한 로직)
        Optional<User> userOptional = userRepository.findByProviderAndProviderId(
                registrationId,
                userInfo.getId()
        );

        // 없으면 이메일로 재시도
        if (userOptional.isEmpty()) {
            userOptional = userRepository.findByEmail(email);
        }

        // This should theoretically not happen if CustomOAuth2UserService works, but for safety:
        if (userOptional.isEmpty()) {
            log.error("User not found after OAuth2 login: email={}, provider={}", email, registrationId);
            throw new RuntimeException("User not found after OAuth2 login");
        }

        User user = userOptional.get();
        String token = jwtTokenProvider.generateToken(user);

        log.info("OAuth2 login successful: userId={}, email={}, provider={}", user.getId(), user.getEmail(), registrationId);

        return UriComponentsBuilder.fromUriString(redirectUri)
                .queryParam("token", token)
                .build().toUriString();
    }
}
