package com.roverz.pharmacymanagement.services;

import com.roverz.pharmacymanagement.models.*;
import com.roverz.pharmacymanagement.repository.AddressRepository;
import com.roverz.pharmacymanagement.repository.OrderRepository;
import com.roverz.pharmacymanagement.repository.ProductRepository;
import com.roverz.pharmacymanagement.repository.UserRepository;
import com.roverz.pharmacymanagement.dto.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.SimpleDateFormat;
import java.util.List;
import java.util.Optional;
import java.util.ArrayList;
import java.util.stream.Collectors;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private ProductService productService;

    private final SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");

    // Create a new order
    @Transactional
    public OrderResponse createOrder(String username, CreateOrderRequest orderRequest) {
        // Get user by username
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // Create or find shipping address
        Address shippingAddress = null;
        if (orderRequest.getShippingAddress() != null) {
            shippingAddress = createOrFindAddress(user, orderRequest.getShippingAddress());
        }

        // Create new order
        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(shippingAddress);
        order.setStatus(OrderStatus.PENDING);
        order.setRedeemedPoints(orderRequest.getRedeemedPoints() != null ? orderRequest.getRedeemedPoints() : 0.0);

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

        // Reduce stock for each product
        for (OrderItem item : orderItems) {
            productService.reduceStock(item.getProduct().getProductId(), item.getQuantity());
        }

        // Convert to response DTO
        return convertToOrderResponse(savedOrder);
    }

    // Get all orders for a user
    public Page<OrderResponse> getOrdersByUser(String username, int page, int size, String sortBy, String sortDirection) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Sort sort = sortDirection.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Order> ordersPage = orderRepository.findByUser(user, pageable);

        return ordersPage.map(this::convertToOrderResponse);
    }

    // Get order by ID
    public Optional<OrderResponse> getOrderById(Long orderId, String username, boolean isAdmin) {
        Optional<Order> orderOpt = orderRepository.findById(orderId);

        if (orderOpt.isPresent()) {
            Order order = orderOpt.get();
            // Check if user owns the order or is admin
            if (!isAdmin && !order.getUser().getUsername().equals(username)) {
                throw new RuntimeException("Access denied: Order does not belong to user");
            }
            return Optional.of(convertToOrderResponse(order));
        }

        return Optional.empty();
    }

    // Update order status (admin only)
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        // Validate status transition
        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);
        Order updatedOrder = orderRepository.save(order);
        return convertToOrderResponse(updatedOrder);
    }

    // Cancel order
    @Transactional
    public OrderResponse cancelOrder(Long orderId, String username, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

        // Check if user owns the order or is admin
        if (!isAdmin && !order.getUser().getUsername().equals(username)) {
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
        Order cancelledOrder = orderRepository.save(order);
        return convertToOrderResponse(cancelledOrder);
    }

    // Helper method to create or find address
    private Address createOrFindAddress(User user, AddressRequest addressRequest) {
        Address address = new Address();
        address.setStreet(addressRequest.getStreet());
        address.setCity(addressRequest.getCity());
        address.setState(addressRequest.getState());
        address.setPostalCode(addressRequest.getPostalCode());
        address.setCountry(addressRequest.getCountry());
        address.setUser(user);

        return addressRepository.save(address);
    }

    // Convert Order entity to OrderResponse DTO
    private OrderResponse convertToOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setOrderId(order.getOrderId());

        // User summary
        if (order.getUser() != null) {
            UserSummary userSummary = new UserSummary();
            userSummary.setUserId(order.getUser().getUserId());
            userSummary.setUsername(order.getUser().getUsername());
            userSummary.setFirstName(order.getUser().getFirstName());
            userSummary.setLastName(order.getUser().getLastName());
            userSummary.setEmail(order.getUser().getEmail());
            response.setUser(userSummary);
        }

        // Shipping address
        if (order.getShippingAddress() != null) {
            AddressResponse addressResponse = new AddressResponse();
            Address addr = order.getShippingAddress();
            addressResponse.setAddressId(addr.getAddressId());
            addressResponse.setStreet(addr.getStreet());
            addressResponse.setCity(addr.getCity());
            addressResponse.setState(addr.getState());
            addressResponse.setPostalCode(addr.getPostalCode());
            addressResponse.setCountry(addr.getCountry());
            response.setShippingAddress(addressResponse);
        }

        response.setTotalAmount(order.getTotalAmount());
        response.setRedeemedPoints(order.getRedeemedPoints());
        response.setStatus(order.getStatus());
        response.setCreatedAt(dateFormat.format(order.getCreatedAt()));
        response.setUpdatedAt(dateFormat.format(order.getUpdatedAt()));

        // Order items
        if (order.getItems() != null) {
            List<OrderItemResponse> itemResponses = order.getItems().stream()
                    .map(this::convertToOrderItemResponse)
                    .collect(Collectors.toList());
            response.setItems(itemResponses);
        }

        return response;
    }

    // Convert OrderItem to OrderItemResponse
    private OrderItemResponse convertToOrderItemResponse(OrderItem orderItem) {
        OrderItemResponse response = new OrderItemResponse();
        response.setOrderItemId(orderItem.getOrderItemId());
        response.setQuantity(orderItem.getQuantity());
        response.setPrice(orderItem.getPrice());

        // Product summary
        if (orderItem.getProduct() != null) {
            ProductSummary productSummary = new ProductSummary();
            Product product = orderItem.getProduct();
            productSummary.setProductId(product.getProductId());
            productSummary.setName(product.getName());
            productSummary.setCategory(product.getCategory());
            productSummary.setRating(product.getRating());
            response.setProduct(productSummary);
        }

        return response;
    }

    // Other methods remain the same...
    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public List<Order> getOrdersByDateRange(String startDate, String endDate) {
        return orderRepository.findOrdersByDateRange(startDate, endDate);
    }

    public List<Order> getUserOrderHistory(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        return orderRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public Double getTotalSales() {
        return orderRepository.calculateTotalSales();
    }

    public Long getOrdersCountByStatus(OrderStatus status) {
        return orderRepository.countByStatus(status);
    }

    public List<Order> getRecentOrders(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        return orderRepository.findAll(pageable).getContent();
    }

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

    public Page<OrderResponse> getAllOrders(int page, int size, String sortBy, String sortDirection) {
        Sort sort = sortDirection.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Order> ordersPage = orderRepository.findAll(pageable);

        return ordersPage.map(this::convertToOrderResponse);
    }

    // Get orders by status summary
    public List<OrderSummaryResponse> getOrdersByStatusSummary(OrderStatus status) {
        List<Order> orders = orderRepository.findByStatus(status);
        return orders.stream()
                .map(this::convertToOrderSummary)
                .collect(Collectors.toList());
    }

    // Get orders by date range summary
    public List<OrderSummaryResponse> getOrdersByDateRangeSummary(String startDate, String endDate) {
        List<Order> orders = orderRepository.findOrdersByDateRange(startDate, endDate);
        return orders.stream()
                .map(this::convertToOrderSummary)
                .collect(Collectors.toList());
    }

    // Get user order history as response DTOs
    public List<OrderResponse> getUserOrderHistoryResponse(String username) {
        List<Order> orders = getUserOrderHistory(username);
        return orders.stream()
                .map(this::convertToOrderResponse)
                .collect(Collectors.toList());
    }

    // Get user pending orders as response DTOs
    public List<OrderResponse> getUserPendingOrdersResponse(String username) {
        List<Order> orders = getUserPendingOrders(username);
        return orders.stream()
                .map(this::convertToOrderResponse)
                .collect(Collectors.toList());
    }

    // Get recent orders summary
    public List<OrderSummaryResponse> getRecentOrdersSummary(int limit) {
        List<Order> orders = getRecentOrders(limit);
        return orders.stream()
                .map(this::convertToOrderSummary)
                .collect(Collectors.toList());
    }

    // Get order statistics
    public OrderStatisticsResponse getOrderStatistics() {
        OrderStatisticsResponse stats = new OrderStatisticsResponse();

        stats.setTotalOrders((long) orderRepository.findAll().size());
        stats.setTotalSales(getTotalSales());
        stats.setPendingOrders(getOrdersCountByStatus(OrderStatus.PENDING));
        stats.setConfirmedOrders(getOrdersCountByStatus(OrderStatus.CONFIRMED));
        stats.setShippedOrders(getOrdersCountByStatus(OrderStatus.SHIPPED));
        stats.setDeliveredOrders(getOrdersCountByStatus(OrderStatus.DELIVERED));
        stats.setCancelledOrders(getOrdersCountByStatus(OrderStatus.CANCELLED));

        return stats;
    }

    // Get user order statistics

    // Convert Order to OrderSummaryResponse
    private OrderSummaryResponse convertToOrderSummary(Order order) {
        OrderSummaryResponse summary = new OrderSummaryResponse();
        summary.setOrderId(order.getOrderId());
        summary.setCustomerName(order.getUser().getFirstName() + " " +
                (order.getUser().getLastName() != null ? order.getUser().getLastName() : ""));
        summary.setTotalAmount(order.getTotalAmount());
        summary.setStatus(order.getStatus());
        summary.setCreatedAt(dateFormat.format(order.getCreatedAt()));
        summary.setItemCount(order.getItems() != null ? order.getItems().size() : 0);

        return summary;
    }
}
