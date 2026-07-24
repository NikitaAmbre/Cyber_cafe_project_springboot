package com.cybercafe.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class BookingRequest {
    private Long userId; // For Admin creating on behalf of customer
    private Long computerId;
    private LocalDate bookingDate;
    private LocalTime loginTime;
    private LocalTime logoutTime;
    private String status; // PENDING, ACTIVE, COMPLETED, CANCELLED
}
