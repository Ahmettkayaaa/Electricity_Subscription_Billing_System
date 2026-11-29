package com.electric.company.repository;

import com.electric.company.model.FaultReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FaultReportRepository extends JpaRepository<FaultReport, Long> {
}