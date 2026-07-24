package com.cybercafe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false, length = 15)
    private String mobileNumber;

    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 20)
    private String role; // "ADMIN" or "CUSTOMER"

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 20)
    private String memberType; // "REGULAR" or "IRREGULAR" or "NONE"

    private LocalDate dateOfBirth;

    private LocalDate joiningDate;

    private LocalDate validityDate;

    private Double balanceAmount = 0.0; // legacy amount deposit/balance
}
