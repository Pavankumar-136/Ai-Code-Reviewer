package com.pavan.codereviewer.dto.review;

import java.util.List;

public record DashboardResponse(long totalReviews, long completedReviews, long failedReviews,
                                long processingReviews, List<ReviewListItem> recentReviews) {}
