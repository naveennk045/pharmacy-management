package com.roverz.pharmacymanagement.services;

import com.roverz.pharmacymanagement.models.*;
import com.roverz.pharmacymanagement.repository.AddressRepository;
import com.roverz.pharmacymanagement.repository.OrderRepository;
import com.roverz.pharmacymanagement.repository.ProductRepository;
import com.roverz.pharmacymanagement.repository.UserRepository;
import com.roverz.pharmacymanagement.dto.CreateOrderRequest;
import com.roverz.pharmacymanagement.dto.OrderItemRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.ArrayList;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ProductService productService;

    @Autowired
    private AddressRepository addressRepository;


    @Transactional
    public Order createOrder(String username, CreateOrderRequest orderRequest) {
        // Get user by username
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // Create new order
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setRedeemedPoints(orderRequest.getRedeemedPoints() != null ? orderRequest.getRedeemedPoints() : 0.0);

        // ✅ Save the address first
        Address address = orderRequest.getShippingAddress();
        address.setUser(user); // important: link address to user
        Address savedAddress = addressRepository.save(address);

        order.setShippingAddress(savedAddress);

        // Create order items and calculate total
        List<OrderItem> orderItems = new ArrayList<>();
        Double totalAmount = 0.0;

        for (OrderItemRequest itemRequest : orderRequest.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemRequest.getProductId()));

            // Check stock availability
            if (!productService.isProductInStock(product.getProductId(), itemRequest.getQuantity())) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(product.getPrice());

            orderItems.add(orderItem);
            totalAmount += (product.getPrice() * itemRequest.getQuantity());
        }

        // Apply redeemed points discount
        totalAmount = Math.max(0, totalAmount - order.getRedeemedPoints());
        order.setTotalAmount(totalAmount);
        order.setItems(orderItems);

        // Save order
        Order savedOrder = orderRepository.save(order);

        // Reduce stock
        for (OrderItem item : orderItems) {
            productService.reduceStock(item.getProduct().getProductId(), item.getQuantity());
        }

        return savedOrder;
    }


    // Get all orders for a user
    public Page<Order> getOrdersByUser(String username, int page, int size, String sortBy, String sortDirection) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Sort sort = sortDirection.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return orderRepository.findByUser(user, pageable);
    }

    // Get all orders (admin only)
    public Page<Order> getAllOrders(int page, int size, String sortBy, String sortDirection) {
        Sort sort = sortDirection.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return orderRepository.findAll(pageable);
    }

    // Get order by ID
    public Optional<Order> getOrderById(Long orderId, String username, boolean isAdmin) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);

        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            // Check if user owns the order or is admin
            if (!isAdmin && !order.getUser().getEmail().equals(username)) {
                throw new RuntimeException("Access denied: Order does not belong to user");
            }
        }

        return orderOpt;
    }

    // Update order status (admin only)
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        // Validate status transition
        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);
        return orderRepository.save(order);
    }

    // Cancel order
    @Transactional
    public Order cancelOrder(Long orderId, String username, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        // Check if user owns the order or is admin
        if (!isAdmin && !order.getUser().getEmail().equals(username)) {
            throw new RuntimeException("Access denied: Cannot cancel order that doesn't belong to user");
        }

        // Check if order can be cancelled
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot cancel order with status: " + order.getStatus());
        }

        // Restore stock for cancelled order
        if (order.getStatus() == OrderStatus.PENDING || order.getStatus() == OrderStatus.CONFIRMED) {
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        return orderRepository.save(order);
    }

    // Get orders by status
    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    // Get orders by date range
    public List<Order> getOrdersByDateRange(String startDate, String endDate) {
        return orderRepository.findOrdersByDateRange(startDate, endDate);
    }

    // Get user's order history
    public List<Order> getUserOrderHistory(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        return orderRepository.findByUserOrderByCreatedAtDesc(user);
    }

    // Calculate total sales (admin only)
    public Double getTotalSales() {
        return orderRepository.calculateTotalSales();
    }

    // Get orders count by status
    public Long getOrdersCountByStatus(OrderStatus status) {
        return orderRepository.countByStatus(status);
    }

    // Get recent orders
    public List<Order> getRecentOrders(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        return orderRepository.findAll(pageable).getContent();
    }

    // Get user's pending orders
    public List<Order> getUserPendingOrders(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        return orderRepository.findByUserAndStatus(user, OrderStatus.PENDING);
    }

    // Private method to validate status transitions
    private void validateStatusTransition(OrderStatus currentStatus, OrderStatus newStatus) {
        boolean isValidTransition = false;

        switch (currentStatus) {
            case PENDING:
                isValidTransition = newStatus == OrderStatus.CONFIRMED ||
                        newStatus == OrderStatus.CANCELLED;
                break;
            case CONFIRMED:
                isValidTransition = newStatus == OrderStatus.SHIPPED ||
                        newStatus == OrderStatus.CANCELLED;
                break;
            case SHIPPED:
                isValidTransition = newStatus == OrderStatus.DELIVERED;
                break;
            case DELIVERED:
            case CANCELLED:
                isValidTransition = false; // Terminal states
                break;
        }

        if (!isValidTransition) {
            throw new RuntimeException("Invalid status transition from " + currentStatus + " to " + newStatus);
        }
    }
}
