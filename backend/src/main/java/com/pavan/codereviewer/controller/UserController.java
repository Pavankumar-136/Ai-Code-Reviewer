package com.pavan.codereviewer.controller;

import com.pavan.codereviewer.dto.auth.*;
import com.pavan.codereviewer.exception.ApiException;
import com.pavan.codereviewer.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    private final AuthService auth;
    public UserController(AuthService auth) { this.auth = auth; }

    @GetMapping("/me")
    AuthResponse.UserView me(Authentication authentication) { return auth.view(auth.getUser(userId(authentication))); }

    @PatchMapping("/me")
    AuthResponse.UserView update(@Valid @RequestBody ProfileUpdateRequest request, Authentication authentication) {
        return auth.view(auth.updateProfile(userId(authentication), request));
    }

    @PostMapping("/me/change-password")
    ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        auth.changePassword(userId(authentication), request); return ResponseEntity.noContent().build();
    }

    private String userId(Authentication auth) {
        if (auth == null || auth.getName() == null) throw ApiException.unauthorized("Please sign in.");
        return auth.getName();
    }
}
