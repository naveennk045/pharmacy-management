package com.roverz.pharmacymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DailyStatsResponse {
    private String date;
    private Long orderCount;
    private Double totalAmount;
}
