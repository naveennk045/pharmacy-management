package com.roverz.pharmacymanagement.repository;


import com.roverz.pharmacymanagement.models.Address;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AddressRepository extends JpaRepository<Address, Long> {
}
