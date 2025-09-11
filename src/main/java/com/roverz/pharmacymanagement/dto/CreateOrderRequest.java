
package com.roverz.pharmacymanagement.dto;

import com.roverz.pharmacymanagement.models.Address;
import com.roverz.pharmacymanagement.models.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

// Request DTO for creating a new order
@Data
@AllArgsConstructor
@NoArgsConstructor
public class CreateOrderRequest {
    private List<OrderItemRequest> items;
    private Address shippingAddress;
    private Double redeemedPoints;
}
