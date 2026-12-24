package com.pavan.codereviewer.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;
import org.springframework.web.client.RestClient;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.Executor;

@Configuration
public class AppConfig {
    @Bean
    Clock clock() { return Clock.systemUTC(); }

    @Bean
    RestClient geminiRestClient(@Value("${app.ai.timeout-seconds:45}") long timeoutSeconds) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(Duration.ofSeconds(timeoutSeconds));
        return RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .requestFactory(factory)
                .build();
    }

    @Bean(name = "reviewExecutor")
    Executor reviewExecutor(@Value("${app.review.processing-threads:4}") int threads) {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(Math.max(2, threads));
        executor.setMaxPoolSize(Math.max(2, threads));
        executor.setQueueCapacity(50);
        executor.setThreadNamePrefix("code-review-");
        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(20);
        executor.initialize();
        return executor;
    }
}
