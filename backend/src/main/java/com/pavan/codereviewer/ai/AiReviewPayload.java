package com.pavan.codereviewer.ai;

import java.util.List;

public record AiReviewPayload(String summary, List<FindingPayload> findings) {
    public record FindingPayload(String category, String severity, String title, String description,
                                 String suggestedFix, Integer startLine, Integer endLine) {}
}
