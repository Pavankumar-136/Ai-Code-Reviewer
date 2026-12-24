package com.pavan.codereviewer.ai;

import com.pavan.codereviewer.model.ReviewFocus;

public interface AiReviewProvider {
    AiReviewPayload review(String language, ReviewFocus focus, String sourceCode);
    String providerName();
}
