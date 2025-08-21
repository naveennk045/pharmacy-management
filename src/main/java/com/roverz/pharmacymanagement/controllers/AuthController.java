package com.roverz.pharmacymanagement.controllers;


import com.roverz.pharmacymanagement.models.User;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/signin")
    public String signIn(@RequestBody User user) {
        return "user sign in successfully";
    }

    @PostMapping("/signup")
    public String signUp(User user) {
        return "user registered successfully";
    }

    @GetMapping("/secured")
    public String secured(User user) {
        return "user registered successfully";
    }

}
