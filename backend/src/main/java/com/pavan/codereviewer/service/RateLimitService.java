package com.pavan.codereviewer.service;

import org.springframework.stereotype.Service;
import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RateLimitService {
    private record Window(long startMillis, AtomicInteger count) {}
    private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
    private final Clock clock;

    public RateLimitService(Clock clock) { this.clock = clock; }

    public boolean allow(String key, int limit, Duration duration) {
        long now = clock.millis();
        Window window = windows.compute(key, (k, current) -> {
            if (current == null || now - current.startMillis() >= duration.toMillis()) return new Window(now, new AtomicInteger(0));
            return current;
        });
        int count = window.count().incrementAndGet();
        if (windows.size() > 10000) windows.entrySet().removeIf(e -> now - e.getValue().startMillis() > Duration.ofHours(2).toMillis());
        return count <= limit;
    }
}
