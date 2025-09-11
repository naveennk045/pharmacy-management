package com.roverz.pharmacymanagement.repository;

import com.roverz.pharmacymanagement.models.Order;
import com.roverz.pharmacymanagement.models.OrderStatus;
import com.roverz.pharmacymanagement.models.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    // Find orders by user
    Page<Order> findByUser(User user, Pageable pageable);
    List<Order> findByUser(User user);

    // Find orders by user ordered by creation date
    List<Order> findByUserOrderByCreatedAtDesc(User user);

    // Find orders by status
    List<Order> findByStatus(OrderStatus status);

    // Find orders by user and status
    List<Order> findByUserAndStatus(User user, OrderStatus status);

    // Count orders by status
    Long countByStatus(OrderStatus status);

    // Find orders by date range
    @Query("SELECT o FROM Order o WHERE DATE(o.createdAt) BETWEEN :startDate AND :endDate")
    List<Order> findOrdersByDateRange(@Param("startDate") String startDate,
                                      @Param("endDate") String endDate);

    // Calculate total sales from delivered orders
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0.0) FROM Order o WHERE o.status = 'DELIVERED'")
    Double calculateTotalSales();

    // Find orders by user and date range
    @Query("SELECT o FROM Order o WHERE o.user = :user AND DATE(o.createdAt) BETWEEN :startDate AND :endDate")
    List<Order> findOrdersByUserAndDateRange(@Param("user") User user,
                                             @Param("startDate") String startDate,
                                             @Param("endDate") String endDate);

    // Find orders by total amount range
    List<Order> findByTotalAmountBetween(Double minAmount, Double maxAmount);

    // Find orders by user and status ordered by creation date
    List<Order> findByUserAndStatusOrderByCreatedAtDesc(User user, OrderStatus status);

    // Get monthly sales data
    @Query("SELECT FUNCTION('YEAR', o.createdAt) as year, FUNCTION('MONTH', o.createdAt) as month, " +
            "SUM(o.totalAmount) as totalSales, COUNT(o) as orderCount " +
            "FROM Order o WHERE o.status = 'DELIVERED' " +
            "GROUP BY FUNCTION('YEAR', o.createdAt), FUNCTION('MONTH', o.createdAt) " +
            "ORDER BY year DESC, month DESC")
    List<Object[]> getMonthlySalesData();

    // Get orders with redeemed points
    @Query("SELECT o FROM Order o WHERE o.redeemedPoints > 0")
    List<Order> findOrdersWithRedeemedPoints();

    // Find orders by user with pagination and status filter
    @Query("SELECT o FROM Order o WHERE o.user = :user AND (:status IS NULL OR o.status = :status)")
    Page<Order> findByUserAndStatusWithPagination(@Param("user") User user,
                                                  @Param("status") OrderStatus status,
                                                  Pageable pageable);

    // Get top customers by order count
    @Query("SELECT o.user, COUNT(o) as orderCount FROM Order o " +
            "GROUP BY o.user ORDER BY orderCount DESC")
    List<Object[]> findTopCustomersByOrderCount(Pageable pageable);

    // Get top customers by total spent
    @Query("SELECT o.user, SUM(o.totalAmount) as totalSpent FROM Order o " +
            "WHERE o.status = 'DELIVERED' " +
            "GROUP BY o.user ORDER BY totalSpent DESC")
    List<Object[]> findTopCustomersByTotalSpent(Pageable pageable);

    // Find orders that need attention (pending for more than specified days)
    @Query("SELECT o FROM Order o WHERE o.status = 'PENDING' AND " +
            "DATEDIFF(CURRENT_DATE, DATE(o.createdAt)) > :days")
    List<Order> findPendingOrdersOlderThan(@Param("days") int days);

    // Get daily order statistics
    @Query("SELECT DATE(o.createdAt) as orderDate, COUNT(o) as orderCount, " +
            "SUM(o.totalAmount) as totalAmount FROM Order o " +
            "WHERE DATE(o.createdAt) BETWEEN :startDate AND :endDate " +
            "GROUP BY DATE(o.createdAt) ORDER BY orderDate DESC")
    List<Object[]> getDailyOrderStatistics(@Param("startDate") String startDate,
                                           @Param("endDate") String endDate);

    // Find orders by shipping address city
    @Query("SELECT o FROM Order o WHERE o.shippingAddress.city = :city")
    List<Order> findOrdersByShippingCity(@Param("city") String city);

    // Get user's order statistics
    @Query("SELECT COUNT(o) as totalOrders, " +
            "SUM(CASE WHEN o.status = 'DELIVERED' THEN o.totalAmount ELSE 0 END) as totalSpent, " +
            "SUM(o.redeemedPoints) as totalPointsRedeemed " +
            "FROM Order o WHERE o.user = :user")
    List<Object[]> getUserOrderStatistics(@Param("user") User user);



    // Count orders by user and status
    Long countByUserAndStatus(User user, OrderStatus status);

    // Find orders by user and status with count
    @Query("SELECT COUNT(o) FROM Order o WHERE o.user = :user AND o.status = :status")
    Long countOrdersByUserAndStatus(@Param("user") User user, @Param("status") OrderStatus status);
}
