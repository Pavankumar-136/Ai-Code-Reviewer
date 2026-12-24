package com.pavan.codereviewer.controller;

import com.pavan.codereviewer.dto.review.*;
import com.pavan.codereviewer.exception.ApiException;
import com.pavan.codereviewer.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class ReviewController {
    private final ReviewService reviews;
    public ReviewController(ReviewService reviews) { this.reviews = reviews; }

    @PostMapping("/reviews")
    ResponseEntity<ReviewResponse> create(@Valid @RequestBody CreateReviewRequest request, Authentication auth) {
        return ResponseEntity.accepted().body(reviews.create(userId(auth), request));
    }
    @GetMapping("/reviews")
    PageResponse<ReviewListItem> history(@RequestParam(defaultValue = "0") int page,
                                         @RequestParam(defaultValue = "20") int size,
                                         @RequestParam(required = false) String language,
                                         @RequestParam(required = false) String status, Authentication auth) {
        return reviews.history(userId(auth), page, size, language, status);
    }
    @GetMapping("/reviews/{id}") ReviewResponse get(@PathVariable String id, Authentication auth) { return reviews.get(userId(auth), id); }
    @DeleteMapping("/reviews/{id}") ResponseEntity<Void> delete(@PathVariable String id, Authentication auth) {
        reviews.delete(userId(auth), id); return ResponseEntity.noContent().build();
    }
    @GetMapping("/dashboard") DashboardResponse dashboard(Authentication auth) { return reviews.dashboard(userId(auth)); }

    private String userId(Authentication auth) { if (auth == null) throw ApiException.unauthorized("Please sign in."); return auth.getName(); }
}
