package com.cybercafe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "bills")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Bill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    private Integer noOfPrints = 0;
    private Double printAmount = 0.0;

    private Integer noOfScans = 0;
    private Double scanAmount = 0.0;

    private Double extraPay = 0.0;

    @Column(nullable = false)
    private Double netAmount = 0.0;

    private Double remainingBalance = 0.0;

    @Column(nullable = false)
    private LocalDateTime billDate = LocalDateTime.now();
}
