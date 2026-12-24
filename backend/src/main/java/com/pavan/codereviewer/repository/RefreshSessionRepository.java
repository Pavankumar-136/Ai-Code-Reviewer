package com.pavan.codereviewer.repository;

import com.pavan.codereviewer.model.RefreshSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
import java.util.List;

public interface RefreshSessionRepository extends MongoRepository<RefreshSession, String> {
    Optional<RefreshSession> findByTokenHash(String tokenHash);
    List<RefreshSession> findByUserIdAndRevokedAtIsNull(String userId);
}
