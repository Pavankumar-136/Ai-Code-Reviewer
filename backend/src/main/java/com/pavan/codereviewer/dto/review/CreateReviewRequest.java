package com.pavan.codereviewer.dto.review;

import com.pavan.codereviewer.model.ReviewFocus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReviewRequest(
        @NotBlank @Size(max = 100) String title,
        @NotBlank @Size(max = 20) String language,
        @NotNull ReviewFocus reviewFocus,
        @NotBlank @Size(max = 20000) String sourceCode
) {}
