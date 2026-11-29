package com.electric.company.service;

import com.electric.company.model.Customer;
import com.electric.company.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {
    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public Customer registerCustomer(Customer customer) {
        Optional<Customer> existingCustomer = customerRepository.findBynationalId(customer.getNationalId());
        if (existingCustomer.isPresent()) {
            throw new IllegalArgumentException("A customer with this National ID number is already registered!");
        }
        return customerRepository.save(customer);
    }

    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    public Customer getCustomerByNationalId(String nationalId) {
        return customerRepository.findBynationalId(nationalId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
    }

    public Customer changePassword(Long id, String oldPassword, String newPassword) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));

        if (!customer.getPassword().equals(oldPassword)) {
            throw new IllegalArgumentException("Your current password is incorrect!");
        }
        if (newPassword == null || newPassword.trim().length() < 4) {
            throw new IllegalArgumentException("The new password must be at least 4 characters long!");
        }

        customer.setPassword(newPassword.trim());
        return customerRepository.save(customer);
    }
}