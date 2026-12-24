package com.pavan.codereviewer.service;

import com.pavan.codereviewer.ai.AiReviewPayload;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.assertj.core.api.Assertions.assertThat;

class ReviewMapperTest {
    private final ReviewMapper mapper = new ReviewMapper();
    @Test void ignoresInventedLineNumbersAndNormalizesUnknownSeverity() {
        var payload = new AiReviewPayload("summary", List.of(new AiReviewPayload.FindingPayload(
                "UNKNOWN", "URGENT", "A title", "A description", "A fix", 999, 1000)));
        var findings = mapper.map(payload, 10);
        assertThat(findings).hasSize(1);
        assertThat(findings.get(0).getCategory()).isEqualTo("BEST_PRACTICE");
        assertThat(findings.get(0).getSeverity()).isEqualTo("INFO");
        assertThat(findings.get(0).getStartLine()).isNull();
    }
}
