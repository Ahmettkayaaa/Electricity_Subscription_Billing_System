package com.electric.company.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "support_applications")
@Data
public class SupportApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 11)
    private String nationalId;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private Integer householdSize;

    private String status = "Under Review";
    private LocalDateTime createdAt = LocalDateTime.now();
}