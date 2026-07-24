package com.cybercafe.controller;

import com.cybercafe.dto.MessageResponse;
import com.cybercafe.entity.ServicePrice;
import com.cybercafe.repository.ServicePriceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/services")
public class ServiceController {

    @Autowired
    private ServicePriceRepository servicePriceRepository;

    @GetMapping
    public ResponseEntity<List<ServicePrice>> getAllServices() {
        return ResponseEntity.ok(servicePriceRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addService(@RequestBody ServicePrice service) {
        if (servicePriceRepository.findByServiceName(service.getServiceName()).isPresent()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Service name already exists!"));
        }
        servicePriceRepository.save(service);
        return ResponseEntity.ok(new MessageResponse("Service added successfully!"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateService(@PathVariable Long id, @RequestBody ServicePrice serviceDetails) {
        ServicePrice service = servicePriceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found with id: " + id));

        service.setPricePerUnit(serviceDetails.getPricePerUnit());
        if (serviceDetails.getUnitType() != null) {
            service.setUnitType(serviceDetails.getUnitType());
        }
        servicePriceRepository.save(service);

        return ResponseEntity.ok(new MessageResponse("Service updated successfully!"));
    }
}
