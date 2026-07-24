package com.cybercafe.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "services")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ServicePrice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String serviceName; // e.g. "COMPUTER_RENTAL", "PRINTING", "SCANNING"

    @Column(nullable = false)
    private Double pricePerUnit;

    @Column(nullable = false, length = 20)
    private String unitType; // e.g. "HOUR", "PAGE", "SCAN"
}
