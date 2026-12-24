package com.pavan.codereviewer.service;

import com.pavan.codereviewer.ai.AiReviewPayload;
import com.pavan.codereviewer.model.ReviewFinding;
import org.springframework.stereotype.Component;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.Set;

@Component
public class ReviewMapper {
    private static final Set<String> CATEGORIES = Set.of("CORRECTNESS", "SECURITY", "PERFORMANCE", "MAINTAINABILITY", "BEST_PRACTICE");
    private static final Set<String> SEVERITIES = Set.of("CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO");

    public List<ReviewFinding> map(AiReviewPayload payload, int lineCount) {
        List<ReviewFinding> result = new ArrayList<>();
        if (payload == null || payload.findings() == null) return result;
        for (AiReviewPayload.FindingPayload source : payload.findings()) {
            if (source == null || blank(source.title()) || blank(source.description())) continue;
            ReviewFinding target = new ReviewFinding(); target.setId(UUID.randomUUID().toString());
            String category = source.category() == null ? "BEST_PRACTICE" : source.category().toUpperCase(Locale.ROOT);
            String severity = source.severity() == null ? "INFO" : source.severity().toUpperCase(Locale.ROOT);
            target.setCategory(CATEGORIES.contains(category) ? category : "BEST_PRACTICE");
            target.setSeverity(SEVERITIES.contains(severity) ? severity : "INFO");
            target.setTitle(limit(source.title(), 140)); target.setDescription(limit(source.description(), 1200));
            target.setSuggestedFix(limit(source.suggestedFix(), 1200));
            Integer start = validLine(source.startLine(), lineCount); Integer end = validLine(source.endLine(), lineCount);
            if (start != null && end != null && end < start) end = start;
            target.setStartLine(start); target.setEndLine(end);
            result.add(target);
            if (result.size() >= 100) break;
        }
        return result;
    }
    private Integer validLine(Integer value, int max) { return value != null && value >= 1 && value <= max ? value : null; }
    private boolean blank(String value) { return value == null || value.isBlank(); }
    private String limit(String value, int max) { if (value == null) return ""; String s = value.trim(); return s.length() <= max ? s : s.substring(0, max); }
}
