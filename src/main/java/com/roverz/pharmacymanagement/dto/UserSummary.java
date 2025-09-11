package com.roverz.pharmacymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserSummary {
    private Long userId;
    private String username;
    private String firstName;
    private String lastName;
    private String email;
}
