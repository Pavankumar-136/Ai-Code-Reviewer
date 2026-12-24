package com.pavan.codereviewer.service;

import com.pavan.codereviewer.model.ReviewFinding;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class StaticAnalysisService {
    private static final List<Pattern> SECRET_PATTERNS = List.of(
            Pattern.compile("(?i)\\b(password|passwd|secret|api[_-]?key|access[_-]?token)\\b\\s*[:=]\\s*[\\\"'][^\\\"']{5,}[\\\"']"),
            Pattern.compile("-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----")
    );

    public List<ReviewFinding> analyze(String code) {
        List<ReviewFinding> findings = new ArrayList<>();
        String[] lines = code.split("\\R", -1);
        for (int i = 0; i < lines.length; i++) {
            for (Pattern pattern : SECRET_PATTERNS) {
                Matcher matcher = pattern.matcher(lines[i]);
                if (matcher.find()) {
                    findings.add(finding("SECURITY", "CRITICAL", "Possible hard-coded secret",
                            "This line appears to contain a credential or private-key marker. The value may be exposed in source control or review history.",
                            "Remove the secret from source code, rotate it if it is real, and load it from a secure environment or secret manager.", i + 1));
                    break;
                }
            }
            if (lines[i].contains("Runtime.getRuntime().exec") || lines[i].contains("new ProcessBuilder")) {
                findings.add(finding("SECURITY", "HIGH", "Process execution requires review",
                        "This line starts or prepares an operating-system process. Confirm that all arguments are trusted and safely separated.",
                        "Avoid shell command construction. Use allow-listed commands and validated arguments where process execution is required.", i + 1));
            }
        }
        return findings;
    }

    private ReviewFinding finding(String category, String severity, String title, String description, String fix, int line) {
        ReviewFinding f = new ReviewFinding();
        f.setId(UUID.randomUUID().toString());
        f.setCategory(category);
        f.setSeverity(severity);
        f.setTitle(title);
        f.setDescription(description);
        f.setSuggestedFix(fix);
        f.setStartLine(line);
        f.setEndLine(line);
        return f;
    }
}
