package com.smarteval.config;

import com.smarteval.entity.Role;
import com.smarteval.entity.User;
import com.smarteval.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        String adminEmail = "admin@smarteval.com";

        // Only create if admin doesn't already exist
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = new User(
                    "Admin",
                    adminEmail,
                    passwordEncoder.encode("admin123"),
                    Role.ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
            System.out.println("✅ [DataSeeder] Admin user created: " + adminEmail);
        } else {
            System.out.println("ℹ️ [DataSeeder] Admin user already exists, skipping.");
        }
    }
}
