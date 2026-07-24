package com.cybercafe.controller;

import com.cybercafe.entity.Bill;
import com.cybercafe.repository.BillRepository;
import com.cybercafe.repository.BookingRepository;
import com.cybercafe.repository.ComputerRepository;
import com.cybercafe.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ComputerRepository computerRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BillRepository billRepository;

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalCustomers = userRepository.findByRole("CUSTOMER").size();
        long totalComputers = computerRepository.count();
        long availableComputers = computerRepository.findByStatus("AVAILABLE").size();
        long activeSessions = bookingRepository.findByStatus("ACTIVE").size();
        long pendingBookings = bookingRepository.findByStatus("PENDING").size();
        long completedBookings = bookingRepository.findByStatus("COMPLETED").size();

        List<Bill> allBills = billRepository.findAll();
        double totalRevenue = allBills.stream()
                .mapToDouble(b -> b.getNetAmount() != null ? b.getNetAmount() : 0.0)
                .sum();

        stats.put("totalCustomers", totalCustomers);
        stats.put("totalComputers", totalComputers);
        stats.put("availableComputers", availableComputers);
        stats.put("activeSessions", activeSessions);
        stats.put("pendingBookings", pendingBookings);
        stats.put("completedBookings", completedBookings);
        stats.put("totalRevenue", totalRevenue);

        return ResponseEntity.ok(stats);
    }
}
