package com.electric.company.service;

import com.electric.company.model.Invoice;
import com.electric.company.repository.InvoiceRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service

public class InvoiceService {

    // Constants: Will only be updated here if the unit kWh price or due period changes
    private static final double UNIT_PRICE_PER_KWH = 2.50;
    private static final int DEFAULT_DUE_DAYS = 15;

    private final InvoiceRepository invoiceRepository;


    public InvoiceService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    // Create new invoice and automatically calculate amount from consumption
    public Invoice createInvoice(Invoice invoice) {
        // Multiplies the entered kWh consumption by the unit price to calculate the invoice amount
        double calculatedAmount = invoice.getConsumptionKwh() * UNIT_PRICE_PER_KWH;
        invoice.setAmount(calculatedAmount);

        // Defaults the due date to 15 days from today if not provided
        if (invoice.getDueDate() == null) {
            invoice.setDueDate(LocalDate.now().plusDays(DEFAULT_DUE_DAYS));
        }

        // Every newly issued invoice is initially marked as "unpaid" (false)
        invoice.setPaid(false);
        return invoiceRepository.save(invoice);
    }

    // Lists all invoices belonging to that customer by subscriber number
    public List<Invoice> getInvoicesBySubscriberNo(String subscriberNo) {
        return invoiceRepository.findBySubscriberNo(subscriberNo);
    }


    public List<Invoice> getAllInvoices(){
        return invoiceRepository.findAll();
    }

    public Invoice payInvoice(Long invoiceId){

        Invoice invoice=invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));

        // Prevents accepting a second payment if the invoice is already paid
        if (invoice.isPaid()) {
            throw new IllegalStateException("This invoice has already been paid.");
        }

        // Sets the payment status to true and updates it in MySQL
        invoice.setPaid(true);
        return invoiceRepository.save(invoice);
    }

}