package com.cybercafe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "computers")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Computer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String name;

    @Column(length = 45)
    private String ipAddress;

    @Column(nullable = false, length = 20)
    private String status = "AVAILABLE"; // "AVAILABLE", "OCCUPIED", "MAINTENANCE"
}
