package com.pavan.codereviewer.service;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class StaticAnalysisServiceTest {
    @Test void identifiesLikelyHardCodedSecretWithoutExecutingCode() {
        var findings = new StaticAnalysisService().analyze("class Demo { String apiKey = \"super-secret-value\"; }");
        assertThat(findings).hasSize(1);
        assertThat(findings.get(0).getCategory()).isEqualTo("SECURITY");
        assertThat(findings.get(0).getSeverity()).isEqualTo("CRITICAL");
    }
}
