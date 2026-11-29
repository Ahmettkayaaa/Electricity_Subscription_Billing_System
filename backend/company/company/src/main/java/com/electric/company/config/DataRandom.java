package com.electric.company.config;

import com.electric.company.model.Customer;
import com.electric.company.model.Invoice;
import com.electric.company.service.CustomerService;
import com.electric.company.service.InvoiceService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Random;

@Component
public class DataRandom implements CommandLineRunner {

    private final CustomerService customerService;
    private final InvoiceService invoiceService;


    public DataRandom(CustomerService customerService, InvoiceService invoiceService) {
        this.customerService = customerService;
        this.invoiceService = invoiceService;
    }

    @Override
    public void run(String... args) {

        if (!customerService.getAllCustomers().isEmpty()) {
            return;
        }

        String[] firstNames = {
                "Ahmet", "Mehmet", "Ayse", "Fatma", "Mustafa", "Zeynep", "Emre", "Elif", "Burak", "Selin",
                "Can", "Deniz", "Mert", "Ece", "Ozan", "Irem", "Kerem", "Buse", "Tolga", "Gamze",
                "Hakan", "Gizem", "Serkan", "Ceren", "Onur", "Melis", "Kaan", "Derya", "Umut", "Esra"
        };

        String[] lastNames = {
                "Yilmaz", "Kaya", "Demir", "Celik", "Sahin", "Yildiz", "Yildirim", "Ozturk", "Aydin", "Ozdemir",
                "Arslan", "Dogan", "Kilic", "Aslan", "Cetin", "Kara", "Koc", "Kurt", "Ozkan", "Simsek",
                "Polat", "Korkmaz", "Cakir", "Erdogan", "Yavuz", "Can", "Acar", "Sari", "Guler", "Tekin"
        };

        Random random = new Random();

        // Generates 30 sample customers and their corresponding invoices
        for (int i = 0; i < 30; i++) {
            String generatedFullName = firstNames[i] + " " + lastNames[i];
            String generatedSubscriberNo = "AB-" + (100000 + i);

            Customer customer = new Customer();
            customer.setFullName(generatedFullName);

            // Generates a realistic 11-digit National ID number not starting with zero
            long idBase = 10000000000L + (long) (random.nextDouble() * 89999999999L);
            customer.setNationalId(String.valueOf(idBase));

            // Generates an initial temporary password for randomly created customers
            customer.setPassword("123456");

            customerService.registerCustomer(customer);

            // Generates 1 or 2 random invoices for each customer
            int invoiceCount = random.nextInt(2) + 1;
            for (int j = 0; j < invoiceCount; j++) {
                Invoice invoice = new Invoice();
                invoice.setSubscriberNo(generatedSubscriberNo);
                invoice.setSubscriberName(generatedFullName);

                // Sets a random electricity consumption between 80 kWh and 450 kWh
                double randomKwh = 80 + random.nextInt(371);
                invoice.setConsumptionKwh(randomKwh);

                // Randomly sets the due date across past and upcoming days
                invoice.setDueDate(LocalDate.now().plusDays(random.nextInt(45) - 15));

                Invoice createdInvoice = invoiceService.createInvoice(invoice);

                // Randomly marks approximately 40% of the generated invoices as "paid"
                if (random.nextInt(10) < 4) {
                    invoiceService.payInvoice(createdInvoice.getId());
                }
            }
        }

        System.out.println("30 sample customers and their invoices were successfully inserted into the MySQL database.");
    }
}