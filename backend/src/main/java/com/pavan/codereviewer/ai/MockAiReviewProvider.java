package com.pavan.codereviewer.ai;

import com.pavan.codereviewer.model.ReviewFocus;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.ai.provider", havingValue = "mock", matchIfMissing = true)
public class MockAiReviewProvider implements AiReviewProvider {
    @Override
    public AiReviewPayload review(String language, ReviewFocus focus, String sourceCode) {
        List<AiReviewPayload.FindingPayload> findings = new ArrayList<>();
        String[] lines = sourceCode.split("\\R", -1);
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i];
            if (line.contains("System.out.println")) {
                findings.add(new AiReviewPayload.FindingPayload(
                        "MAINTAINABILITY", "LOW", "Replace console output with a logger",
                        "Console output is useful during development but can make production diagnostics difficult to manage.",
                        "Use a configured logger and an appropriate log level.", i + 1, i + 1));
            }
            if (line.matches(".*\\b==\\s*\"[^\"]*\".*")) {
                findings.add(new AiReviewPayload.FindingPayload(
                        "CORRECTNESS", "MEDIUM", "Possible string comparison issue",
                        "This line appears to compare string values with ==. In Java, == compares object references.",
                        "Use equals() or Objects.equals() when comparing string contents.", i + 1, i + 1));
            }
        }
        String summary = findings.isEmpty()
                ? "The development review completed. No sample rules matched; this mock provider does not perform a full AI analysis."
                : "The development review found " + findings.size() + " potential improvement(s). This is a mock-provider result, not a full AI analysis.";
        return new AiReviewPayload(summary, findings);
    }

    @Override
    public String providerName() { return "mock-development"; }
}
