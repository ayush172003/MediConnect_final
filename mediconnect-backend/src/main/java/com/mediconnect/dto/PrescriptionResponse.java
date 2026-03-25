package com.mediconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PrescriptionResponse {
    private Long id;
    private String doctorName;
    private String doctorSpecialization;
    private Long doctorId;
    private String patientName;
    private LocalDateTime date;
    private String diagnosis;
    private String medicines;
    private String notes;
}
