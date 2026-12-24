package com.pavan.codereviewer.service;

import com.pavan.codereviewer.dto.review.*;
import com.pavan.codereviewer.exception.ApiException;
import com.pavan.codereviewer.model.CodeReview;
import com.pavan.codereviewer.model.ReviewStatus;
import com.pavan.codereviewer.repository.CodeReviewRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.stereotype.Service;
import java.time.Clock;
import java.time.Duration;
import java.util.List;

@Service
public class ReviewService {
    private final CodeReviewRepository reviews;
    private final ReviewProcessor processor;
    private final MongoTemplate mongo;
    private final Clock clock;
    private final RateLimitService rateLimit;
    private final int maxCodeChars;
    private final int maxPageSize;
    private final int perHour;

    public ReviewService(CodeReviewRepository reviews, ReviewProcessor processor, MongoTemplate mongo, Clock clock,
                         RateLimitService rateLimit, @Value("${app.review.max-code-chars:20000}") int maxCodeChars,
                         @Value("${app.review.max-history-page-size:50}") int maxPageSize,
                         @Value("${app.review.max-reviews-per-hour:10}") int perHour) {
        this.reviews = reviews; this.processor = processor; this.mongo = mongo; this.clock = clock; this.rateLimit = rateLimit;
        this.maxCodeChars = maxCodeChars; this.maxPageSize = maxPageSize; this.perHour = perHour;
    }

    public ReviewResponse create(String userId, CreateReviewRequest request) {
        if (!"java".equalsIgnoreCase(request.language())) throw ApiException.badRequest("UNSUPPORTED_LANGUAGE", "Java is the only language enabled in this release.");
        if (request.sourceCode().length() > maxCodeChars) throw ApiException.badRequest("CODE_TOO_LARGE", "Source code exceeds the configured character limit.");
        if (request.sourceCode().isBlank()) throw ApiException.badRequest("EMPTY_CODE", "Please submit source code to review.");
        if (!rateLimit.allow("review:" + userId, perHour, Duration.ofHours(1))) throw ApiException.rateLimited("You have reached the review limit. Please try again later.");
        CodeReview review = new CodeReview(); review.setUserId(userId); review.setTitle(request.title().trim());
        review.setLanguage("java"); review.setReviewFocus(request.reviewFocus()); review.setSourceCode(request.sourceCode());
        review.setStatus(ReviewStatus.PENDING); review.setCreatedAt(clock.instant()); review.setUpdatedAt(clock.instant());
        CodeReview saved = reviews.save(review);
        try {
            processor.process(saved.getId());
        } catch (TaskRejectedException rejected) {
            saved.setStatus(ReviewStatus.FAILED);
            saved.setErrorCode("REVIEW_QUEUE_FULL");
            saved.setErrorMessage("The review queue is currently full. Please try again in a moment.");
            saved.setUpdatedAt(clock.instant());
            saved.setCompletedAt(clock.instant());
            saved = reviews.save(saved);
        }
        return ReviewResponse.from(saved);
    }

    public ReviewResponse get(String userId, String id) {
        return ReviewResponse.from(reviews.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound));
    }

    public void delete(String userId, String id) {
        CodeReview review = reviews.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
        reviews.delete(review);
    }

    public PageResponse<ReviewListItem> history(String userId, int page, int size, String language, String status) {
        int safePage = Math.max(0, page); int safeSize = Math.min(Math.max(1, size), maxPageSize);
        Query query = new Query(Criteria.where("userId").is(userId));
        if (language != null && !language.isBlank()) query.addCriteria(Criteria.where("language").is(language.toLowerCase(java.util.Locale.ROOT)));
        if (status != null && !status.isBlank()) {
            try { query.addCriteria(Criteria.where("status").is(ReviewStatus.valueOf(status.toUpperCase(java.util.Locale.ROOT)))); }
            catch (IllegalArgumentException ex) { throw ApiException.badRequest("INVALID_STATUS", "The requested review status is invalid."); }
        }
        long total = mongo.count(query, CodeReview.class);
        query.with(Sort.by(Sort.Direction.DESC, "createdAt")).skip((long) safePage * safeSize).limit(safeSize);
        List<ReviewListItem> content = mongo.find(query, CodeReview.class).stream().map(ReviewListItem::from).toList();
        int pages = (int) Math.ceil((double) total / safeSize);
        return new PageResponse<>(content, safePage, safeSize, total, pages, safePage == 0, safePage >= Math.max(0, pages - 1));
    }

    public DashboardResponse dashboard(String userId) {
        return new DashboardResponse(reviews.countByUserId(userId), reviews.countByUserIdAndStatus(userId, ReviewStatus.COMPLETED),
                reviews.countByUserIdAndStatus(userId, ReviewStatus.FAILED),
                reviews.countByUserIdAndStatus(userId, ReviewStatus.PENDING) + reviews.countByUserIdAndStatus(userId, ReviewStatus.PROCESSING),
                reviews.findTop6ByUserIdOrderByCreatedAtDesc(userId).stream().map(ReviewListItem::from).toList());
    }

    public void recoverInterruptedReviews() {
        List<CodeReview> interrupted = reviews.findAll().stream()
                .filter(r -> r.getStatus() == ReviewStatus.PENDING || r.getStatus() == ReviewStatus.PROCESSING).toList();
        for (CodeReview review : interrupted) {
            review.setStatus(ReviewStatus.FAILED); review.setErrorCode("PROCESS_INTERRUPTED");
            review.setErrorMessage("The application restarted before this review finished. Submit it again to retry.");
            review.setUpdatedAt(clock.instant()); review.setCompletedAt(clock.instant()); reviews.save(review);
        }
    }
}
