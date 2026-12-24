package com.pavan.codereviewer.dto.auth;

import java.time.Instant;

public record AuthResponse(String accessToken, long expiresInSeconds, UserView user) {
    public record UserView(String id, String name, String email, String role, Instant createdAt) {}
}
