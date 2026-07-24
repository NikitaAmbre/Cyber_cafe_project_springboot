package com.cybercafe.repository;

import com.cybercafe.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Boolean existsByUsername(String username);
    Boolean existsByEmail(String email);
    List<User> findByRole(String role);
    Page<User> findByRole(String role, Pageable pageable);
    
    Page<User> findByRoleAndFullNameContainingIgnoreCaseOrRoleAndUsernameContainingIgnoreCase(
        String role1, String fullName, String role2, String username, Pageable pageable
    );
}
