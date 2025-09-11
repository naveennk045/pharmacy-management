package com.roverz.pharmacymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MonthlySalesResponse {
    private Integer year;
    private Integer month;
    private Double totalSales;
    private Long orderCount;
}
