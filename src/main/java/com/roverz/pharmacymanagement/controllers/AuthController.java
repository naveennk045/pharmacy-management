package com.roverz.pharmacymanagement.controllers;

import com.roverz.pharmacymanagement.dto.LoginResponse;
import com.roverz.pharmacymanagement.dto.RegisterRequest;
import com.roverz.pharmacymanagement.services.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    // Signup endpoint
    @PostMapping("/signup")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        authService.registerUser(request);
        return ResponseEntity.ok("User registered successfully!");
    }

    // Login endpoint (basic auth already handles authentication)
    @GetMapping("/login")
    public ResponseEntity<LoginResponse> login() {
        return ResponseEntity.ok(new LoginResponse("Login successful!"));
    }
}
