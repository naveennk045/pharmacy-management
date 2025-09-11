package com.roverz.pharmacymanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductSummary {
    private Long productId;
    private String name;
    private String category;
    private Double rating;
}
