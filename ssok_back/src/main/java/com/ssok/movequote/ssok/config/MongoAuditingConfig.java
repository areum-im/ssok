package com.ssok.movequote.ssok.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

/**
 * Spring Data MongoDB Auditing 설정을 활성화합니다.
 * 이를 통해 @CreatedDate, @LastModifiedDate 어노테이션이 작동하게 됩니다.
 */
@Configuration
@EnableMongoAuditing // MongoDB Auditing 기능 활성화
public class MongoAuditingConfig {
}