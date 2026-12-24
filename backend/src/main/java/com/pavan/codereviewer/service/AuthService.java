package com.pavan.codereviewer.service;

import com.pavan.codereviewer.dto.auth.*;
import com.pavan.codereviewer.exception.ApiException;
import com.pavan.codereviewer.model.RefreshSession;
import com.pavan.codereviewer.model.User;
import com.pavan.codereviewer.repository.RefreshSessionRepository;
import com.pavan.codereviewer.repository.UserRepository;
import com.pavan.codereviewer.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

@Service
public class AuthService {
    public record Session(AuthResponse response, String refreshToken) {}
    private final UserRepository users;
    private final RefreshSessionRepository sessions;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final TokenHashService tokenHash;
    private final Clock clock;
    private final long refreshTtlDays;
    private final SecureRandom random = new SecureRandom();

    public AuthService(UserRepository users, RefreshSessionRepository sessions, PasswordEncoder encoder,
                       JwtService jwt, TokenHashService tokenHash, Clock clock,
                       @Value("${app.jwt.refresh-ttl-days:14}") long refreshTtlDays) {
        this.users = users; this.sessions = sessions; this.encoder = encoder; this.jwt = jwt;
        this.tokenHash = tokenHash; this.clock = clock; this.refreshTtlDays = refreshTtlDays;
    }

    public Session register(RegisterRequest request) {
        validateBcryptPasswordLength(request.password());
        String email = normalizeEmail(request.email());
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("An account with this email already exists.");
        User user = new User(); user.setName(request.name().trim()); user.setEmail(email);
        user.setPasswordHash(encoder.encode(request.password())); user.setRole("USER");
        user.setCreatedAt(clock.instant()); user.setUpdatedAt(clock.instant());
        return issue(users.save(user));
    }

    public Session login(LoginRequest request) {
        if (request.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw ApiException.unauthorized("Email or password is incorrect.");
        }
        String email = normalizeEmail(request.email());
        User user = users.findByEmailIgnoreCase(email).orElse(null);
        if (user == null || !encoder.matches(request.password(), user.getPasswordHash()))
            throw ApiException.unauthorized("Email or password is incorrect.");
        return issue(user);
    }

    public Session refresh(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) throw ApiException.unauthorized("Your session has expired. Please sign in again.");
        RefreshSession old = sessions.findByTokenHash(tokenHash.hash(rawToken)).orElse(null);
        Instant now = clock.instant();
        if (old == null || old.getRevokedAt() != null || old.getExpiresAt() == null || !old.getExpiresAt().isAfter(now))
            throw ApiException.unauthorized("Your session has expired. Please sign in again.");
        old.setRevokedAt(now); sessions.save(old);
        User user = users.findById(old.getUserId()).orElseThrow(() -> ApiException.unauthorized("Your session is no longer valid."));
        return issue(user);
    }

    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        sessions.findByTokenHash(tokenHash.hash(rawToken)).ifPresent(session -> { session.setRevokedAt(clock.instant()); sessions.save(session); });
    }

    public AuthResponse.UserView view(User user) { return toView(user); }
    public User getUser(String id) { return users.findById(id).orElseThrow(ApiException::notFound); }
    public User updateProfile(String userId, ProfileUpdateRequest request) {
        User user = getUser(userId); user.setName(request.name().trim()); user.setUpdatedAt(clock.instant()); return users.save(user);
    }
    public void changePassword(String userId, ChangePasswordRequest request) {
        validateBcryptPasswordLength(request.newPassword());
        User user = getUser(userId);
        if (!encoder.matches(request.currentPassword(), user.getPasswordHash())) throw ApiException.badRequest("CURRENT_PASSWORD_INVALID", "Current password is incorrect.");
        user.setPasswordHash(encoder.encode(request.newPassword())); user.setUpdatedAt(clock.instant()); users.save(user);
        sessions.findByUserIdAndRevokedAtIsNull(userId).forEach(s -> { s.setRevokedAt(clock.instant()); sessions.save(s); });
    }

    private Session issue(User user) {
        byte[] bytes = new byte[48]; random.nextBytes(bytes);
        String rawRefresh = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        RefreshSession stored = new RefreshSession(); stored.setUserId(user.getId()); stored.setTokenHash(tokenHash.hash(rawRefresh));
        stored.setCreatedAt(clock.instant()); stored.setExpiresAt(clock.instant().plus(refreshTtlDays, ChronoUnit.DAYS));
        sessions.save(stored);
        return new Session(new AuthResponse(jwt.createAccessToken(user), jwt.expiresInSeconds(), toView(user)), rawRefresh);
    }
    private AuthResponse.UserView toView(User user) { return new AuthResponse.UserView(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getCreatedAt()); }
    private void validateBcryptPasswordLength(String password) {
        if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("PASSWORD_TOO_LONG", "Password must not exceed 72 UTF-8 bytes when using BCrypt.");
        }
    }
    private String normalizeEmail(String email) { return email.trim().toLowerCase(java.util.Locale.ROOT); }
}
