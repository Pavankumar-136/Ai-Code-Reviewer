package com.pavan.codereviewer.service;

import com.pavan.codereviewer.ai.AiProviderException;
import com.pavan.codereviewer.ai.AiReviewPayload;
import com.pavan.codereviewer.ai.AiReviewProvider;
import com.pavan.codereviewer.model.CodeReview;
import com.pavan.codereviewer.model.ReviewFinding;
import com.pavan.codereviewer.model.ReviewStatus;
import com.pavan.codereviewer.repository.CodeReviewRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReviewProcessor {
    private static final Logger log = LoggerFactory.getLogger(ReviewProcessor.class);
    private final CodeReviewRepository reviews;
    private final AiReviewProvider provider;
    private final StaticAnalysisService staticAnalysis;
    private final ReviewMapper mapper;
    private final Clock clock;

    public ReviewProcessor(CodeReviewRepository reviews, AiReviewProvider provider, StaticAnalysisService staticAnalysis,
                           ReviewMapper mapper, Clock clock) {
        this.reviews = reviews; this.provider = provider; this.staticAnalysis = staticAnalysis; this.mapper = mapper; this.clock = clock;
    }

    @Async("reviewExecutor")
    public void process(String reviewId) {
        CodeReview review = reviews.findById(reviewId).orElse(null);
        if (review == null || review.getStatus() != ReviewStatus.PENDING) return;
        try {
            review.setStatus(ReviewStatus.PROCESSING); review.setUpdatedAt(clock.instant()); reviews.save(review);
            List<ReviewFinding> findings = new ArrayList<>(staticAnalysis.analyze(review.getSourceCode()));
            AiReviewPayload ai = provider.review(review.getLanguage(), review.getReviewFocus(), review.getSourceCode());
            findings.addAll(mapper.map(ai, review.getSourceCode().split("\\R", -1).length));
            review.setFindings(findings);
            review.setSummary(ai.summary() == null || ai.summary().isBlank() ? buildSummary(findings) : safe(ai.summary(), 1500));
            review.setProvider(provider.providerName()); review.setStatus(ReviewStatus.COMPLETED);
            review.setErrorCode(null); review.setErrorMessage(null); review.setCompletedAt(clock.instant()); review.setUpdatedAt(clock.instant());
            reviews.save(review);
        } catch (AiProviderException ex) {
            log.warn("AI review provider failed. reviewId={} reason={}", reviewId, ex.getMessage());
            fail(review, "AI_PROVIDER_UNAVAILABLE", "The AI review service could not complete this review. Please try again.");
        } catch (Exception ex) {
            log.error("Review processing failed. reviewId={}", reviewId, ex);
            fail(review, "REVIEW_PROCESSING_FAILED", "The review could not be completed. Please try again.");
        }
    }

    private void fail(CodeReview review, String code, String message) {
        review.setStatus(ReviewStatus.FAILED); review.setErrorCode(code); review.setErrorMessage(message);
        review.setUpdatedAt(clock.instant()); review.setCompletedAt(clock.instant()); reviews.save(review);
    }
    private String buildSummary(List<ReviewFinding> findings) {
        if (findings.isEmpty()) return "No issues were identified by the configured review checks. This does not guarantee that the code is defect-free.";
        return "The review identified " + findings.size() + " potential issue(s). Review the findings and verify each suggestion before applying it.";
    }
    private String safe(String value, int max) { String s = value.trim(); return s.length() > max ? s.substring(0, max) : s; }
}
