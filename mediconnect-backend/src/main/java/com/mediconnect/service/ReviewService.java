package com.mediconnect.service;

import com.mediconnect.entity.Doctor;
import com.mediconnect.entity.Patient;
import com.mediconnect.entity.Review;
import com.mediconnect.repository.DoctorRepository;
import com.mediconnect.repository.PatientRepository;
import com.mediconnect.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    @Transactional
    public Review addReview(Long doctorId, String patientEmail, String comment, Double rating) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        
        Patient patient = patientRepository.findByUserEmail(patientEmail)
                .orElseThrow(() -> new IllegalArgumentException("Patient not found"));

        Review review = Review.builder()
                .doctor(doctor)
                .patient(patient)
                .comment(comment)
                .rating(rating)
                .createdAt(LocalDateTime.now())
                .build();

        Review savedReview = reviewRepository.save(review);
        
        // Update doctor's average rating
        List<Review> doctorReviews = reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
        double avgRating = doctorReviews.stream().mapToDouble(Review::getRating).average().orElse(0.0);
        doctor.setRating(avgRating);
        doctorRepository.save(doctor);

        return savedReview;
    }

    public List<Review> getDoctorReviews(Long doctorId) {
        return reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
    }
    
    public List<Review> getMyReviews(String email) {
        Doctor doctor = doctorRepository.findByUserEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Doctor not found"));
        return getDoctorReviews(doctor.getId());
    }
}
