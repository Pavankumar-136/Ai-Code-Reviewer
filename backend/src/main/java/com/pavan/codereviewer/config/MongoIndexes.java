package com.pavan.codereviewer.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import java.time.Duration;

@Configuration
public class MongoIndexes {
    @Bean
    ApplicationRunner ensureIndexes(MongoTemplate mongoTemplate) {
        return args -> {
            mongoTemplate.indexOps("refresh_sessions").createIndex(new Index().on("tokenHash", Sort.Direction.ASC).unique());
            mongoTemplate.indexOps("refresh_sessions").createIndex(new Index().on("expiresAt", Sort.Direction.ASC).expire(Duration.ZERO));
        };
    }
}
