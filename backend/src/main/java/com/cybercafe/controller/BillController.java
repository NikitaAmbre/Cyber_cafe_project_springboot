package com.cybercafe.controller;

import com.cybercafe.dto.BillRequest;
import com.cybercafe.dto.MessageResponse;
import com.cybercafe.entity.Bill;
import com.cybercafe.entity.Booking;
import com.cybercafe.entity.ServicePrice;
import com.cybercafe.entity.User;
import com.cybercafe.repository.BillRepository;
import com.cybercafe.repository.BookingRepository;
import com.cybercafe.repository.ServicePriceRepository;
import com.cybercafe.repository.UserRepository;
import com.cybercafe.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bills")
public class BillController {

    @Autowired
    private BillRepository billRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ServicePriceRepository servicePriceRepository;

    @GetMapping
    public ResponseEntity<?> getAllBills(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String search) {

        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean isAdmin = userDetails.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Bill> bills;
        if (!isAdmin) {
            bills = billRepository.findByBookingUserId(userDetails.getId(), pageable);
        } else if (search != null && !search.isBlank()) {
            bills = billRepository.findByBookingUserFullNameContainingIgnoreCase(search, pageable);
        } else {
            bills = billRepository.findAll(pageable);
        }

        return ResponseEntity.ok(bills);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getBillById(@PathVariable Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found with id: " + id));
        return ResponseEntity.ok(bill);
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<?> getBillByBookingId(@PathVariable Long bookingId) {
        Optional<Bill> bill = billRepository.findByBookingId(bookingId);
        return bill.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> generateBill(@RequestBody BillRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + request.getBookingId()));

        Optional<Bill> existingBill = billRepository.findByBookingId(booking.getId());
        Bill bill = existingBill.orElseGet(Bill::new);

        bill.setBooking(booking);
        bill.setNoOfPrints(request.getNoOfPrints() != null ? request.getNoOfPrints() : 0);
        bill.setNoOfScans(request.getNoOfScans() != null ? request.getNoOfScans() : 0);
        bill.setExtraPay(request.getExtraPay() != null ? request.getExtraPay() : 0.0);

        double printRate = servicePriceRepository.findByServiceName("PRINTING")
                .map(ServicePrice::getPricePerUnit).orElse(5.0);
        double scanRate = servicePriceRepository.findByServiceName("SCANNING")
                .map(ServicePrice::getPricePerUnit).orElse(5.0);

        double printAmount = bill.getNoOfPrints() * printRate;
        double scanAmount = bill.getNoOfScans() * scanRate;

        bill.setPrintAmount(printAmount);
        bill.setScanAmount(scanAmount);

        User user = booking.getUser();
        double sessionAmount = booking.getSessionAmount() != null ? booking.getSessionAmount() : 0.0;

        if ("REGULAR".equalsIgnoreCase(user.getMemberType())) {
            double extrasTotal = printAmount + scanAmount + bill.getExtraPay();
            bill.setNetAmount(extrasTotal);
            double currentBalance = user.getBalanceAmount() != null ? user.getBalanceAmount() : 0.0;
            double remaining = currentBalance - extrasTotal;
            bill.setRemainingBalance(remaining);

            user.setBalanceAmount(remaining);
            userRepository.save(user);
        } else {
            double grandTotal = sessionAmount + printAmount + scanAmount + bill.getExtraPay();
            bill.setNetAmount(grandTotal);
            bill.setRemainingBalance(0.0);
        }

        bill.setBillDate(LocalDateTime.now());
        billRepository.save(bill);

        return ResponseEntity.ok(bill);
    }
}
