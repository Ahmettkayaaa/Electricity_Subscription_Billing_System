package com.electric.company.repository;

import com.electric.company.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;


@Repository

public interface InvoiceRepository extends JpaRepository<Invoice,Long> {
    List<Invoice> findBySubscriberNo(String subscriberNo);
}
