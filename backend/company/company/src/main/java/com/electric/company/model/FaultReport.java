package com.electric.company.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "fault_reports")
@Data
public class FaultReport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String subscriberNumber;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private String description;

    private String status = "Ekip Yönlendirildi";
    private LocalDateTime createdAt = LocalDateTime.now();
}