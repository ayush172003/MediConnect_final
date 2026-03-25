package com.mediconnect.repository;

import com.mediconnect.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
    List<Review> findByPatientIdOrderByCreatedAtDesc(Long patientId);
}
