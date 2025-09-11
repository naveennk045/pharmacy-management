package com.roverz.pharmacymanagement.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.sql.Timestamp;

@Entity
@Table(name = "loyalty_ledgers")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoyaltyLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ledgerId;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Double changeAmount; // +ve earned, -ve redeemed

    private String type; // "EARN", "REDEEM"

    private String reason; // e.g., "Order #123"

    @ManyToOne
    @JoinColumn(name = "order_id")
    private Order order;

    @CreationTimestamp
    @Column(updatable = false)
    private Timestamp createdAt;
}
