package com.ssok.movequote.ssok.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // 클라이언트가 메시지를 구독할 때 사용할 공통 경로 (prefix)
        // 예: /topic/notifications/{userId}
        registry.enableSimpleBroker("/topic");

        // 클라이언트가 서버로 메시지를 보낼 때 사용할 경로 (prefix)
        // 예: /app/chat
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 클라이언트가 WebSocket에 연결하기 위한 주소 (endpoint)
        // SockJS는 WebSocket을 지원하지 않는 브라우저에서도 유사하게 동작하도록 도와줌
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*") // 모든 출처에서의 연결을 허용 (개발용)
                .withSockJS();
    }
}
