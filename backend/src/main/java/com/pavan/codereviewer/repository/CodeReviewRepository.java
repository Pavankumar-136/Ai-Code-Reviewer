package com.pavan.codereviewer.repository;

import com.pavan.codereviewer.model.CodeReview;
import com.pavan.codereviewer.model.ReviewStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface CodeReviewRepository extends MongoRepository<CodeReview, String> {
    Optional<CodeReview> findByIdAndUserId(String id, String userId);
    List<CodeReview> findTop6ByUserIdOrderByCreatedAtDesc(String userId);
    long countByUserId(String userId);
    long countByUserIdAndStatus(String userId, ReviewStatus status);
}
