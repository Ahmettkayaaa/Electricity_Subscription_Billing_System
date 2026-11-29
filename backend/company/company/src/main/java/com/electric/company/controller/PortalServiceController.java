package com.electric.company.controller;

import com.electric.company.model.FaultReport;
import com.electric.company.model.SupportApplication;
import com.electric.company.repository.FaultReportRepository;
import com.electric.company.repository.SupportApplicationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "*")
public class PortalServiceController {

    private final SupportApplicationRepository supportRepository;
    private final FaultReportRepository faultRepository;

    public PortalServiceController(SupportApplicationRepository supportRepository, FaultReportRepository faultRepository) {
        this.supportRepository = supportRepository;
        this.faultRepository = faultRepository;
    }

    // Elektrik Tüketim Desteği Başvurusu
    @PostMapping("/support")
    public ResponseEntity<SupportApplication> createSupport(@RequestBody SupportApplication application) {
        return ResponseEntity.ok(supportRepository.save(application));
    }

    // Anlık Arıza Bildirimi Kaydı
    @PostMapping("/fault")
    public ResponseEntity<FaultReport> createFault(@RequestBody FaultReport report) {
        return ResponseEntity.ok(faultRepository.save(report));
    }
}