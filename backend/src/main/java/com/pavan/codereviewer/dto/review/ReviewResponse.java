package com.pavan.codereviewer.dto.review;

import com.pavan.codereviewer.model.CodeReview;
import com.pavan.codereviewer.model.ReviewFinding;
import com.pavan.codereviewer.model.ReviewFocus;
import com.pavan.codereviewer.model.ReviewStatus;
import java.time.Instant;
import java.util.List;

public record ReviewResponse(
        String id, String title, String language, ReviewFocus reviewFocus, ReviewStatus status,
        String summary, Integer score, String provider, String sourceCode,
        String errorCode, String errorMessage, List<ReviewFinding> findings,
        Instant createdAt, Instant updatedAt, Instant completedAt
) {
    public static ReviewResponse from(CodeReview review) {
        return new ReviewResponse(review.getId(), review.getTitle(), review.getLanguage(), review.getReviewFocus(),
                review.getStatus(), review.getSummary(), review.getScore(), review.getProvider(), review.getSourceCode(),
                review.getErrorCode(), review.getErrorMessage(), review.getFindings(), review.getCreatedAt(),
                review.getUpdatedAt(), review.getCompletedAt());
    }
}
