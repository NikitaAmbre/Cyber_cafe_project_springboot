package com.cybercafe.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SignupRequest {
    @NotBlank
    @Size(min = 2, max = 100)
    private String fullName;

    @NotBlank
    @Size(min = 3, max = 50)
    private String username;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Pattern(regexp = "^[0-9]{10}$", message = "Mobile number must be 10 digits")
    private String mobileNumber;

    @NotBlank
    @Size(min = 6, max = 40)
    private String password;

    private String confirmPassword;

    private String role; // "ADMIN" or "CUSTOMER"

    private String address;

    private String memberType; // "REGULAR" or "IRREGULAR"

    private Double balanceAmount = 0.0;
}
