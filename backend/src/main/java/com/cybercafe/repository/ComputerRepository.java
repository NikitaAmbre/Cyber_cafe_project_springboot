package com.cybercafe.repository;

import com.cybercafe.entity.Computer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ComputerRepository extends JpaRepository<Computer, Long> {
    List<Computer> findByStatus(String status);
    Page<Computer> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Boolean existsByName(String name);
}
