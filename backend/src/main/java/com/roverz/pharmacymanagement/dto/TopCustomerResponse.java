package com.roverz.pharmacymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TopCustomerResponse {
    private String customerName;
    private String email;
    private Long orderCount;
    private Double totalSpent;
}
