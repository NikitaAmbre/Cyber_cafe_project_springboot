package com.cybercafe.config;

import com.cybercafe.entity.Computer;
import com.cybercafe.entity.ServicePrice;
import com.cybercafe.entity.User;
import com.cybercafe.repository.ComputerRepository;
import com.cybercafe.repository.ServicePriceRepository;
import com.cybercafe.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ComputerRepository computerRepository;

    @Autowired
    private ServicePriceRepository servicePriceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Initialize Default Admin
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setFullName("System Administrator");
            admin.setUsername("admin");
            admin.setEmail("admin@cybercafe.com");
            admin.setMobileNumber("9876543210");
            admin.setPassword(passwordEncoder.encode("adminpassword"));
            admin.setRole("ADMIN");
            admin.setAddress("Main Server Room");
            admin.setMemberType("NONE");
            admin.setJoiningDate(LocalDate.now());
            userRepository.save(admin);
            System.out.println("Default Admin Created: admin / adminpassword");
        }

        // Initialize Sample Customer
        if (!userRepository.existsByUsername("john_doe")) {
            User customer = new User();
            customer.setFullName("John Doe");
            customer.setUsername("john_doe");
            customer.setEmail("john@example.com");
            customer.setMobileNumber("9123456789");
            customer.setPassword(passwordEncoder.encode("customerpassword"));
            customer.setRole("CUSTOMER");
            customer.setAddress("123 Tech Street");
            customer.setMemberType("REGULAR");
            customer.setBalanceAmount(500.0);
            customer.setDateOfBirth(LocalDate.of(1998, 5, 15));
            customer.setJoiningDate(LocalDate.now());
            customer.setValidityDate(LocalDate.now().plusYears(1));
            userRepository.save(customer);
            System.out.println("Sample Customer Created: john_doe / customerpassword");
        }

        // Initialize Service Prices
        if (servicePriceRepository.count() == 0) {
            ServicePrice rental = new ServicePrice(null, "COMPUTER_RENTAL", 20.0, "HOUR");
            ServicePrice printing = new ServicePrice(null, "PRINTING", 5.0, "PAGE");
            ServicePrice scanning = new ServicePrice(null, "SCANNING", 5.0, "SCAN");
            servicePriceRepository.save(rental);
            servicePriceRepository.save(printing);
            servicePriceRepository.save(scanning);
            System.out.println("Default Service Prices Initialized");
        }

        // Initialize Default Computers
        if (computerRepository.count() == 0) {
            for (int i = 1; i <= 10; i++) {
                Computer pc = new Computer();
                pc.setName("PC-" + String.format("%02d", i));
                pc.setIpAddress("192.168.1." + (100 + i));
                pc.setStatus("AVAILABLE");
                computerRepository.save(pc);
            }
            System.out.println("Default 10 Computers Initialized");
        }
    }
}
