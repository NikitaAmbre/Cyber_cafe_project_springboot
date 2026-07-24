package com.cybercafe.controller;

import com.cybercafe.dto.BookingRequest;
import com.cybercafe.dto.MessageResponse;
import com.cybercafe.entity.Booking;
import com.cybercafe.entity.Computer;
import com.cybercafe.entity.ServicePrice;
import com.cybercafe.entity.User;
import com.cybercafe.repository.BookingRepository;
import com.cybercafe.repository.ComputerRepository;
import com.cybercafe.repository.ServicePriceRepository;
import com.cybercafe.repository.UserRepository;
import com.cybercafe.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ComputerRepository computerRepository;

    @Autowired
    private ServicePriceRepository servicePriceRepository;

    @GetMapping
    public ResponseEntity<?> getBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {

        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean isAdmin = userDetails.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Booking> bookings;
        if (!isAdmin) {
            bookings = bookingRepository.findByUserId(userDetails.getId(), pageable);
        } else if (search != null && !search.isBlank()) {
            bookings = bookingRepository.findByUserFullNameContainingIgnoreCase(search, pageable);
        } else if (status != null && !status.isBlank()) {
            bookings = bookingRepository.findByStatus(status, pageable);
        } else {
            bookings = bookingRepository.findAll(pageable);
        }

        return ResponseEntity.ok(bookings);
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean isAdmin = userDetails.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        Long targetUserId = (isAdmin && request.getUserId() != null) ? request.getUserId() : userDetails.getId();

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Computer computer = null;
        if (request.getComputerId() != null) {
            computer = computerRepository.findById(request.getComputerId())
                    .orElseThrow(() -> new RuntimeException("Computer not found"));
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setComputer(computer);
        booking.setBookingDate(request.getBookingDate() != null ? request.getBookingDate() : LocalDate.now());
        booking.setLoginTime(request.getLoginTime() != null ? request.getLoginTime() : LocalTime.now());
        booking.setStatus(request.getStatus() != null ? request.getStatus() : "PENDING");

        if ("ACTIVE".equalsIgnoreCase(booking.getStatus()) && computer != null) {
            computer.setStatus("OCCUPIED");
            computerRepository.save(computer);
        }

        bookingRepository.save(booking);

        return ResponseEntity.ok(new MessageResponse("Booking created successfully!"));
    }

    @PutMapping("/{id}/start")
    public ResponseEntity<?> startSession(@PathVariable Long id, @RequestParam(required = false) Long computerId) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (computerId != null) {
            Computer computer = computerRepository.findById(computerId)
                    .orElseThrow(() -> new RuntimeException("Computer not found"));
            booking.setComputer(computer);
        }

        if (booking.getComputer() == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Please select a computer for this session."));
        }

        booking.setLoginTime(LocalTime.now());
        booking.setStatus("ACTIVE");

        Computer computer = booking.getComputer();
        computer.setStatus("OCCUPIED");
        computerRepository.save(computer);

        bookingRepository.save(booking);

        return ResponseEntity.ok(new MessageResponse("Session started successfully!"));
    }

    @PutMapping("/{id}/end")
    public ResponseEntity<?> endSession(@PathVariable Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        LocalTime logoutTime = LocalTime.now();
        booking.setLogoutTime(logoutTime);
        booking.setStatus("COMPLETED");

        // Calculate time duration
        LocalTime loginTime = booking.getLoginTime();
        Duration duration = Duration.between(loginTime, logoutTime);
        if (duration.isNegative()) {
            duration = duration.plusDays(1);
        }
        long hours = duration.toHours();
        long minutes = duration.toMinutesPart();

        booking.setTotalTime(hours + " hr " + minutes + " mm");

        // Fetch hourly rate
        double hourlyRate = servicePriceRepository.findByServiceName("COMPUTER_RENTAL")
                .map(ServicePrice::getPricePerUnit).orElse(20.0);

        double amount = hours * hourlyRate;
        if (minutes >= 45) {
            amount += 15;
        } else if (minutes >= 30) {
            amount += 10;
        } else if (minutes >= 15) {
            amount += 5;
        }
        booking.setSessionAmount(amount);

        // Release computer
        if (booking.getComputer() != null) {
            Computer computer = booking.getComputer();
            computer.setStatus("AVAILABLE");
            computerRepository.save(computer);
        }

        bookingRepository.save(booking);

        return ResponseEntity.ok(booking);
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus("CANCELLED");
        if (booking.getComputer() != null && "OCCUPIED".equals(booking.getComputer().getStatus())) {
            Computer computer = booking.getComputer();
            computer.setStatus("AVAILABLE");
            computerRepository.save(computer);
        }

        bookingRepository.save(booking);
        return ResponseEntity.ok(new MessageResponse("Booking cancelled successfully!"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBooking(@PathVariable Long id) {
        if (!bookingRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new MessageResponse("Booking not found"));
        }
        bookingRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Booking record deleted!"));
    }
}
