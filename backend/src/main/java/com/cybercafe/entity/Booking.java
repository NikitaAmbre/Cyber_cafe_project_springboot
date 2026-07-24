package com.cybercafe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "computer_id")
    private Computer computer;

    @Column(nullable = false)
    private LocalDate bookingDate;

    @Column(nullable = false)
    private LocalTime loginTime;

    private LocalTime logoutTime;

    private String totalTime; // e.g. "1 hr 15 mm"

    @Column(nullable = false, length = 20)
    private String status = "PENDING"; // "PENDING", "ACTIVE", "COMPLETED", "CANCELLED"

    private Double sessionAmount = 0.0;
}
