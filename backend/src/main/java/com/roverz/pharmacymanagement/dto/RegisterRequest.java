package com.roverz.pharmacymanagement.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String mobileNumber;
    private String password;
}
