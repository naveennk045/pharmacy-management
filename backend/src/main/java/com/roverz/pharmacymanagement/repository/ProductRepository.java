package com.roverz.pharmacymanagement.repository;

import com.roverz.pharmacymanagement.models.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // Find products by name (case-insensitive)
    List<Product> findByNameContainingIgnoreCase(String name);

    // Find products by category
    List<Product> findByCategory(String category);

    // Find products with low stock
    List<Product> findByStockQuantityLessThan(Integer threshold);

    // Find products by price range
    List<Product> findByPriceBetween(Double minPrice, Double maxPrice);

    // Find products with rating greater than or equal to specified value
    List<Product> findByRatingGreaterThanEqualOrderByRatingDesc(Double rating);

    // Find products by category and price range
    List<Product> findByCategoryAndPriceBetween(String category, Double minPrice, Double maxPrice);

    // Find products by category and rating
    List<Product> findByCategoryAndRatingGreaterThanEqual(String category, Double rating);

    // Find products in stock
    List<Product> findByStockQuantityGreaterThan(Integer quantity);

    // Get distinct categories
    @Query("SELECT DISTINCT p.category FROM Product p WHERE p.category IS NOT NULL")
    List<String> findDistinctCategories();

    // Find products by name and category
    List<Product> findByNameContainingIgnoreCaseAndCategory(String name, String category);

    // Find top N products by rating
    List<Product> findTop10ByOrderByRatingDesc();

    // Find recently added products
    List<Product> findTop10ByOrderByCreatedAtDesc();

    // Custom query to find products with stock less than threshold and specific category
    @Query("SELECT p FROM Product p WHERE p.stockQuantity < ?1 AND p.category = ?2")
    List<Product> findLowStockProductsByCategory(Integer threshold, String category);
}
