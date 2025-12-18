package com.ssok.movequote.ssok;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.Environment;

@SpringBootApplication
public class SsokApplication {

    public static void main(String[] args) {
        // 1. Spring 애플리케이션을 실행하고 실행 컨텍스트를 얻습니다.
        ConfigurableApplicationContext context = SpringApplication.run(SsokApplication.class, args);
        

        // 2. 환경(Environment) 객체를 가져옵니다.
        Environment env = context.getEnvironment();

        // 3. 서버 포트 번호를 가져옵니다. (기본 8080)
        String port = env.getProperty("server.port");
        if (port == null) {
            port = "8080";
        }

        // 4. 스웨거 UI 주소를 구성합니다.
        String swaggerUrl = "http://localhost:" + port + "/swagger-ui/index.html";

        // 5. 구성된 스웨거 주소를 콘솔에 출력합니다.
        System.out.println("\n\n"
                + "===========================================================\n"
                + "🚀 SSOK Backend Application Started! 🚀\n"
                + "===========================================================\n"
                + "🔗 API Documentation (Swagger UI): " + swaggerUrl + "\n"
                + // 👈 이 줄이 추가되었습니다.
                "===========================================================\n");
    }

}
