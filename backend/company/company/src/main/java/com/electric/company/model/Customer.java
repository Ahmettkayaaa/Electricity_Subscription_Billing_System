package com.electric.company.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "customers")
@Data
public class Customer{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 11)
    private String nationalId;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String password;
}