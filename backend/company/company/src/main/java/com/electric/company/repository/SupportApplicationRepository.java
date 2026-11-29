package com.electric.company.repository;

import com.electric.company.model.SupportApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SupportApplicationRepository extends JpaRepository<SupportApplication, Long> {
}