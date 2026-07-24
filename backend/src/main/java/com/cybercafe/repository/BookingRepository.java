package com.cybercafe.repository;

import com.cybercafe.entity.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserId(Long userId);
    Page<Booking> findByUserId(Long userId, Pageable pageable);
    List<Booking> findByStatus(String status);
    Page<Booking> findByStatus(String status, Pageable pageable);
    Page<Booking> findByUserFullNameContainingIgnoreCase(String fullName, Pageable pageable);
}
