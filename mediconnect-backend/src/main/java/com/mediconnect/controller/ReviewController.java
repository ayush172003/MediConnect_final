package com.mediconnect.controller;

import com.mediconnect.entity.Review;
import com.mediconnect.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping("/doctor/{doctorId}")
    public ResponseEntity<Review> submitReview(
            @PathVariable Long doctorId,
            @RequestBody Map<String, Object> payload,
            Authentication auth) {
        
        String comment = (String) payload.get("comment");
        Double rating = Double.valueOf(payload.get("rating").toString());
        
        return ResponseEntity.ok(reviewService.addReview(doctorId, auth.getName(), comment, rating));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Review>> getDoctorReviews(@PathVariable Long doctorId) {
        return ResponseEntity.ok(reviewService.getDoctorReviews(doctorId));
    }

    @GetMapping("/me")
    public ResponseEntity<List<Review>> getMyReviews(Authentication auth) {
        return ResponseEntity.ok(reviewService.getMyReviews(auth.getName()));
    }
}
