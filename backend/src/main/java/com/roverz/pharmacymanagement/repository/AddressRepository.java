package com.roverz.pharmacymanagement.repository;

import com.roverz.pharmacymanagement.models.Address;
import com.roverz.pharmacymanagement.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUser(User user);

    // Find address by user and address details (to avoid duplicates)
    Optional<Address> findByUserAndStreetAndCityAndStateAndPostalCode(
            User user, String street, String city, String state, String postalCode);
}
