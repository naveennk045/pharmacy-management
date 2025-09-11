package com.roverz.pharmacymanagement.controllers;

import com.roverz.pharmacymanagement.models.Order;
import com.roverz.pharmacymanagement.models.OrderStatus;
import com.roverz.pharmacymanagement.services.OrderService;
import com.roverz.pharmacymanagement.dto.CreateOrderRequest;
import com.roverz.pharmacymanagement.dto.UpdateOrderStatusRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.Collection;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // Create a new order
    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest orderRequest,
                                         Authentication authentication) {
        try {
            String username = authentication.getName();
            Order createdOrder = orderService.createOrder(username, orderRequest);
            return new ResponseEntity<>(createdOrder, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>("Error creating order: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get user's orders
    @GetMapping("/my-orders")
    public ResponseEntity<Page<Order>> getUserOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection,
            Authentication authentication) {

        String username = authentication.getName();
        Page<Order> orders = orderService.getOrdersByUser(username, page, size, sortBy, sortDirection);
        return ResponseEntity.ok(orders);
    }

    // Get all orders (admin only)
    @GetMapping("/admin/all")
    public ResponseEntity<?> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        Page<Order> orders = orderService.getAllOrders(page, size, sortBy, sortDirection);
        return ResponseEntity.ok(orders);
    }

    // Get order by ID
    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrderById(@PathVariable Long orderId,
                                          Authentication authentication) {
        try {
            String username = authentication.getName();
            boolean isAdmin = isAdmin(authentication);

            Optional<Order> order = orderService.getOrderById(orderId, username, isAdmin);
            if (order.isPresent()) {
                return ResponseEntity.ok(order.get());
            } else {
                return new ResponseEntity<>("Order not found with id: " + orderId,
                        HttpStatus.NOT_FOUND);
            }
        } catch (RuntimeException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.FORBIDDEN);
        } catch (Exception e) {
            return new ResponseEntity<>("Error retrieving order: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Update order status (admin only)
    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long orderId,
                                               @RequestBody UpdateOrderStatusRequest request,
                                               Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        try {
            Order updatedOrder = orderService.updateOrderStatus(orderId, request.getStatus());
            return ResponseEntity.ok(updatedOrder);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>("Error updating order status: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Cancel order
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long orderId,
                                         Authentication authentication) {
        try {
            String username = authentication.getName();
            boolean isAdmin = isAdmin(authentication);

            Order cancelledOrder = orderService.cancelOrder(orderId, username, isAdmin);
            return ResponseEntity.ok(cancelledOrder);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>("Error cancelling order: " + e.getMessage(),
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get orders by status (admin only)
    @GetMapping("/admin/status/{status}")
    public ResponseEntity<?> getOrdersByStatus(@PathVariable OrderStatus status,
                                               Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        List<Order> orders = orderService.getOrdersByStatus(status);
        return ResponseEntity.ok(orders);
    }

    // Get orders by date range (admin only)
    @GetMapping("/admin/date-range")
    public ResponseEntity<?> getOrdersByDateRange(@RequestParam String startDate,
                                                  @RequestParam String endDate,
                                                  Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        List<Order> orders = orderService.getOrdersByDateRange(startDate, endDate);
        return ResponseEntity.ok(orders);
    }

    // Get user's order history
    @GetMapping("/history")
    public ResponseEntity<List<Order>> getUserOrderHistory(Authentication authentication) {
        String username = authentication.getName();
        List<Order> orders = orderService.getUserOrderHistory(username);
        return ResponseEntity.ok(orders);
    }

    // Get user's pending orders
    @GetMapping("/pending")
    public ResponseEntity<List<Order>> getUserPendingOrders(Authentication authentication) {
        String username = authentication.getName();
        List<Order> orders = orderService.getUserPendingOrders(username);
        return ResponseEntity.ok(orders);
    }

    // Get total sales (admin only)
    @GetMapping("/admin/total-sales")
    public ResponseEntity<?> getTotalSales(Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        Double totalSales = orderService.getTotalSales();
        return ResponseEntity.ok(new SalesResponse(totalSales));
    }

    // Get orders count by status (admin only)
    @GetMapping("/admin/count/{status}")
    public ResponseEntity<?> getOrdersCountByStatus(@PathVariable OrderStatus status,
                                                    Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        Long count = orderService.getOrdersCountByStatus(status);
        return ResponseEntity.ok(new CountResponse(count));
    }

    // Get recent orders (admin only)
    @GetMapping("/admin/recent")
    public ResponseEntity<?> getRecentOrders(@RequestParam(defaultValue = "10") int limit,
                                             Authentication authentication) {
        if (!isAdmin(authentication)) {
            return new ResponseEntity<>("Access denied: Admin privileges required",
                    HttpStatus.FORBIDDEN);
        }

        List<Order> orders = orderService.getRecentOrders(limit);
        return ResponseEntity.ok(orders);
    }

    // Get current user info
    @GetMapping("/user-info")
    public ResponseEntity<?> getCurrentUserInfo(Authentication authentication) {
        String username = authentication.getName();
        Collection<? extends GrantedAuthority> authorities = authentication.getAuthorities();

        return ResponseEntity.ok(new UserInfoResponse(username, authorities.toString()));
    }

    // Helper method to check if user is admin
    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Response DTOs
    public static class SalesResponse {
        private Double totalSales;

        public SalesResponse(Double totalSales) {
            this.totalSales = totalSales;
        }

        public Double getTotalSales() {
            return totalSales;
        }

        public void setTotalSales(Double totalSales) {
            this.totalSales = totalSales;
        }
    }

    public static class CountResponse {
        private Long count;

        public CountResponse(Long count) {
            this.count = count;
        }

        public Long getCount() {
            return count;
        }

        public void setCount(Long count) {
            this.count = count;
        }
    }

    public static class UserInfoResponse {
        private String username;
        private String authorities;

        public UserInfoResponse(String username, String authorities) {
            this.username = username;
            this.authorities = authorities;
        }

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getAuthorities() {
            return authorities;
        }

        public void setAuthorities(String authorities) {
            this.authorities = authorities;
        }
    }
}
