package com.roverz.pharmacymanagement.dto;

import com.roverz.pharmacymanagement.models.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderResponse {
    private Long orderId;
    private UserSummary user;
    private AddressResponse shippingAddress;
    private Double totalAmount;
    private Double redeemedPoints;
    private OrderStatus status;
    private List<OrderItemResponse> items;
    private String createdAt;
    private String updatedAt;

    public void setItems(List<OrderItemResponse> itemResponses) {
    }
}
