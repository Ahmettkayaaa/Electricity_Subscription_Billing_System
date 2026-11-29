package com.electric.company.controller;

import com.electric.company.model.Customer;
import com.electric.company.model.Invoice;
import com.electric.company.service.CustomerService;
import com.electric.company.service.InvoiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "*")
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final CustomerService customerService;

    public InvoiceController(InvoiceService invoiceService, CustomerService customerService) {
        this.invoiceService = invoiceService;
        this.customerService = customerService;
    }

    @PostMapping
    public ResponseEntity<Invoice> createInvoice(@RequestBody Invoice invoice) {
        Invoice createdInvoice = invoiceService.createInvoice(invoice);
        return ResponseEntity.ok(createdInvoice);
    }

    @GetMapping("/subscriber/{subscriberNo}")
    public ResponseEntity<List<Invoice>> getInvoicesBySubscriberNo(@PathVariable String subscriberNo) {
        return ResponseEntity.ok(invoiceService.getInvoicesBySubscriberNo(subscriberNo));
    }

    // SECURE INVOICE INQUIRY (Verified with Subscriber No + National ID)
    @GetMapping("/verify")
    public ResponseEntity<?> getVerifiedInvoices(
            @RequestParam String subscriberNo,
            @RequestParam String nationalId) {

        Customer customer;
        try {
            customer = customerService.getCustomerByNationalId(nationalId.trim());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("Customer with the entered National ID number could not be found!");
        }

        List<Invoice> invoices = invoiceService.getInvoicesBySubscriberNo(subscriberNo.trim().toUpperCase());
        if (invoices.isEmpty()) {
            return ResponseEntity.badRequest().body("No invoices found matching this subscriber number!");
        }

        // Compare invoice subscriber name with National ID owner name
        String invoiceOwner = invoices.get(0).getSubscriberName().trim();
        String customerName = customer.getFullName().trim();

        if (!invoiceOwner.equalsIgnoreCase(customerName)) {
            return ResponseEntity.status(403).body("Security Warning: The subscriber number and National ID number do not match!");
        }

        return ResponseEntity.ok(invoices);
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<Invoice> payInvoice(@PathVariable Long id) {
        Invoice paidInvoice = invoiceService.payInvoice(id);
        return ResponseEntity.ok(paidInvoice);
    }
}