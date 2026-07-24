package com.cybercafe.controller;

import com.cybercafe.dto.MessageResponse;
import com.cybercafe.entity.Computer;
import com.cybercafe.repository.ComputerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/computers")
public class ComputerController {

    @Autowired
    private ComputerRepository computerRepository;

    @GetMapping
    public ResponseEntity<?> getAllComputers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String search) {

        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Computer> computers;
        if (search != null && !search.isBlank()) {
            computers = computerRepository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            computers = computerRepository.findAll(pageable);
        }

        return ResponseEntity.ok(computers);
    }

    @GetMapping("/available")
    public ResponseEntity<List<Computer>> getAvailableComputers() {
        List<Computer> available = computerRepository.findByStatus("AVAILABLE");
        return ResponseEntity.ok(available);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getComputerById(@PathVariable Long id) {
        Computer computer = computerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Computer not found with id: " + id));
        return ResponseEntity.ok(computer);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addComputer(@RequestBody Computer computer) {
        if (computerRepository.existsByName(computer.getName())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Computer name already exists!"));
        }
        if (computer.getStatus() == null || computer.getStatus().isBlank()) {
            computer.setStatus("AVAILABLE");
        }
        computerRepository.save(computer);
        return ResponseEntity.ok(new MessageResponse("Computer added successfully!"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateComputer(@PathVariable Long id, @RequestBody Computer computerDetails) {
        Computer computer = computerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Computer not found with id: " + id));

        computer.setName(computerDetails.getName());
        computer.setIpAddress(computerDetails.getIpAddress());
        if (computerDetails.getStatus() != null) {
            computer.setStatus(computerDetails.getStatus());
        }
        computerRepository.save(computer);

        return ResponseEntity.ok(new MessageResponse("Computer updated successfully!"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteComputer(@PathVariable Long id) {
        if (!computerRepository.existsById(id)) {
            return ResponseEntity.badRequest().body(new MessageResponse("Computer not found"));
        }
        computerRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Computer deleted successfully!"));
    }
}
