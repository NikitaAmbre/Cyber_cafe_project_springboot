package com.cybercafe.repository;

import com.cybercafe.entity.Bill;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByBookingId(Long bookingId);
    Page<Bill> findByBookingUserId(Long userId, Pageable pageable);
    Page<Bill> findByBookingUserFullNameContainingIgnoreCase(String fullName, Pageable pageable);
}
