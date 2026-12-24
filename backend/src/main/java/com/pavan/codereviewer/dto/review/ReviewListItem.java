package com.pavan.codereviewer.dto.review;

import com.pavan.codereviewer.model.CodeReview;
import com.pavan.codereviewer.model.ReviewFocus;
import com.pavan.codereviewer.model.ReviewStatus;
import java.time.Instant;

public record ReviewListItem(String id, String title, String language, ReviewFocus reviewFocus,
                             ReviewStatus status, String summary, Integer score, String provider,
                             int findingCount, Instant createdAt, Instant updatedAt, Instant completedAt,
                             String errorMessage) {
    public static ReviewListItem from(CodeReview review) {
        return new ReviewListItem(review.getId(), review.getTitle(), review.getLanguage(), review.getReviewFocus(),
                review.getStatus(), review.getSummary(), review.getScore(), review.getProvider(),
                review.getFindings() == null ? 0 : review.getFindings().size(), review.getCreatedAt(),
                review.getUpdatedAt(), review.getCompletedAt(), review.getErrorMessage());
    }
}
