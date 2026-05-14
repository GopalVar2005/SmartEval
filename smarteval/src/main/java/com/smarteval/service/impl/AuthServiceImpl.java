package com.smarteval.service.impl;

import com.smarteval.dto.AuthResponse;
import com.smarteval.dto.LoginRequest;
import com.smarteval.dto.RegisterRequest;
import com.smarteval.entity.Role;
import com.smarteval.entity.User;
import com.smarteval.repository.UserRepository;
import com.smarteval.security.JwtUtil;
import com.smarteval.service.AuthService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // ✅ Proper Constructor Injection
    public AuthServiceImpl(UserRepository userRepository,
            BCryptPasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public Object register(RegisterRequest request) {

        User user = new User(
                request.getName(),
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                Role.valueOf(request.getRole()));

        // 🛡️ FACULTY accounts require admin approval before they can login
        if (user.getRole() == Role.FACULTY) {
            user.setEnabled(false);
        }

        userRepository.save(user);

        if (user.getRole() == Role.FACULTY) {
            return Map.of("message", "Registration successful. You can login after admin approval.");
        }
        
        // Auto-login for STUDENT
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getRole().name(), user.getName(), user.getEmail(), user.getCollegeId(),
                user.getProfilePictureUrl());
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid Username or Password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid Username or Password");
        }

        // 🛡️ Check if account is approved (enabled)
        if (!Boolean.TRUE.equals(user.getEnabled())) {
            throw new RuntimeException("Your account is pending admin approval. Please contact the administrator.");
        }

        String token = jwtUtil.generateToken(user.getEmail());

        // Return BOTH the token, role name, and user info
        return new AuthResponse(token, user.getRole().name(), user.getName(), user.getEmail(), user.getCollegeId(),
                user.getProfilePictureUrl());
    }
}