package com.electric.company.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name="Invoices")
@Data
public class Invoice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private  String subscriberNo;

    @Column(nullable = false)
    private String subscriberName;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private Double consumptionKwh;

    @Column(nullable = false)
    private LocalDate dueDate;

    private boolean isPaid= false;

}