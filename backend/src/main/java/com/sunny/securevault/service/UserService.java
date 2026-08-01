package com.sunny.securevault.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.sunny.securevault.dto.LoginRequest;
import com.sunny.securevault.dto.RegisterRequest;
import com.sunny.securevault.entity.User;
import com.sunny.securevault.repository.UserRepository;
import com.sunny.securevault.security.JwtService;
import com.sunny.securevault.exception.DuplicateEmailException;
import com.sunny.securevault.exception.InvalidCredentialsException;
import com.sunny.securevault.exception.UserNotFoundException;
import com.sunny.securevault.service.AsyncService;

@Service
public class UserService {
   private static final Logger logger =
        LoggerFactory.getLogger(UserService.class);
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
private JwtService jwtService;

@Autowired
private AsyncService asyncService;

    // Register User
    public String register(RegisterRequest request) {

      if (userRepository.findByEmail(request.getEmail()).isPresent()) {
        logger.warn("Registration failed. Email already exists: {}", request.getEmail());
    throw new DuplicateEmailException("Email already exists");
}

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        // BCrypt Hashing
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        userRepository.save(user);
        logger.info("User registered successfully: {}", request.getEmail());
        asyncService.sendEmail(request.getEmail());

        asyncService.logActivity("New user registered: " + request.getEmail());

        asyncService.recalculatePasswordStrength(request.getPassword());

        return "User Registered Successfully";
    }

    // Login User
   public String login(LoginRequest request) {

    User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new UserNotFoundException("User not found"));

    if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {

       String token = jwtService.generateToken(user.getEmail());
       logger.info("Login successful for user: {}", request.getEmail());

        asyncService.logActivity("User logged in: " + request.getEmail());

        return token;

    }
    logger.warn("Login failed for user: {}", request.getEmail());
    throw new InvalidCredentialsException("Invalid Credentials");
}
}