package com.pavan.codereviewer.controller;

import com.pavan.codereviewer.dto.auth.*;
import com.pavan.codereviewer.service.AuthService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import com.pavan.codereviewer.service.RateLimitService;
import com.pavan.codereviewer.exception.ApiException;
import java.time.Duration;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private static final String COOKIE = "refreshToken";
    private final AuthService authService;
    private final RateLimitService rateLimit;
    private final boolean secureCookies;
    private final long refreshTtlDays;

    public AuthController(AuthService authService, RateLimitService rateLimit,
                          @Value("${app.security.secure-cookies:false}") boolean secureCookies,
                          @Value("${app.jwt.refresh-ttl-days:14}") long refreshTtlDays) {
        this.authService = authService; this.rateLimit = rateLimit; this.secureCookies = secureCookies; this.refreshTtlDays = refreshTtlDays;
    }

    @PostMapping("/register")
    ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request, HttpServletResponse response, HttpServletRequest servletRequest) {
        checkLimit("register:" + servletRequest.getRemoteAddr(), 5, Duration.ofHours(1));
        AuthService.Session session = authService.register(request); setCookie(response, session.refreshToken(), Duration.ofDays(refreshTtlDays));
        return ResponseEntity.status(201).body(session.response());
    }

    @PostMapping("/login")
    ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response, HttpServletRequest servletRequest) {
        checkLimit("login:" + servletRequest.getRemoteAddr(), 8, Duration.ofMinutes(15));
        AuthService.Session session = authService.login(request); setCookie(response, session.refreshToken(), Duration.ofDays(refreshTtlDays));
        return ResponseEntity.ok(session.response());
    }

    @PostMapping("/refresh")
    ResponseEntity<AuthResponse> refresh(@CookieValue(name = COOKIE, required = false) String token, HttpServletResponse response) {
        AuthService.Session session = authService.refresh(token); setCookie(response, session.refreshToken(), Duration.ofDays(refreshTtlDays));
        return ResponseEntity.ok(session.response());
    }

    @PostMapping("/logout")
    ResponseEntity<Void> logout(@CookieValue(name = COOKIE, required = false) String token, HttpServletResponse response) {
        authService.logout(token); setCookie(response, "", Duration.ZERO); return ResponseEntity.noContent().build();
    }

    private void checkLimit(String key, int limit, Duration window) {
        if (!rateLimit.allow(key, limit, window)) throw ApiException.rateLimited("Too many attempts. Please wait before trying again.");
    }

    private void setCookie(HttpServletResponse response, String token, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(COOKIE, token).httpOnly(true).secure(secureCookies)
                .sameSite("Lax").path("/api/v1/auth").maxAge(maxAge).build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
