package com.pavan.codereviewer.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class ReviewRecoveryRunner implements ApplicationRunner {
    private final ReviewService reviews;
    public ReviewRecoveryRunner(ReviewService reviews) { this.reviews = reviews; }
    @Override public void run(ApplicationArguments args) { reviews.recoverInterruptedReviews(); }
}
