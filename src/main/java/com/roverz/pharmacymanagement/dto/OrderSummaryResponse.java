package com.roverz.pharmacymanagement.dto;

import com.roverz.pharmacymanagement.models.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderSummaryResponse {
    private Long orderId;
    private String customerName;
    private Double totalAmount;
    private OrderStatus status;
    private String createdAt;
    private Integer itemCount;
}
