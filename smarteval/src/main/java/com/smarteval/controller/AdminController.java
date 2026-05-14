package com.smarteval.controller;

import com.smarteval.entity.QuizAttempt;
import com.smarteval.entity.Role;
import com.smarteval.entity.User;
import com.smarteval.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserBadgeRepository userBadgeRepository;

    public AdminController(UserRepository userRepository,
            QuizRepository quizRepository,
            QuestionRepository questionRepository,
            QuizAttemptRepository quizAttemptRepository,
            UserBadgeRepository userBadgeRepository) {
        this.userRepository = userRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userBadgeRepository = userBadgeRepository;
    }

    // 📊 Full Admin Dashboard Stats
    @GetMapping("/dashboard")
    public Map<String, Object> adminDashboard() {
        Map<String, Object> stats = new LinkedHashMap<>();

        // Counts
        stats.put("totalStudents", userRepository.countByRole(Role.STUDENT));
        stats.put("totalFaculty", userRepository.countByRole(Role.FACULTY));
        stats.put("totalQuizzes", quizRepository.count());
        stats.put("totalQuestions", questionRepository.count());

        List<QuizAttempt> allAttempts = quizAttemptRepository.findAll();
        stats.put("totalAttempts", allAttempts.size());

        // Pending approvals
        long pendingCount = userRepository.findByRoleAndEnabled(Role.FACULTY, false).size();
        stats.put("pendingApprovals", pendingCount);

        // Average score
        double avgScore = allAttempts.stream()
                .mapToInt(QuizAttempt::getScore)
                .average()
                .orElse(0.0);
        stats.put("averageScore", Math.round(avgScore * 10.0) / 10.0);

        // Total cheat incidents
        int totalCheats = allAttempts.stream()
                .mapToInt(QuizAttempt::getCheatCount)
                .sum();
        stats.put("cheatIncidents", totalCheats);

        // Total badges awarded
        stats.put("totalBadges", userBadgeRepository.count());

        // Recent activity: last 10 attempts
        List<Map<String, Object>> recentActivity = allAttempts.stream()
                .sorted(Comparator.comparing(
                        (QuizAttempt a) -> a.getSubmittedAt() != null ? a.getSubmittedAt() : a.getCreatedAt(),
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(10)
                .map(a -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", a.getId());
                    item.put("quizTitle", a.getQuizTitle());
                    item.put("studentId", a.getStudentId());

                    // Resolve student name
                    String studentName = userRepository.findById(a.getStudentId())
                            .map(User::getName)
                            .orElse("Unknown");
                    item.put("studentName", studentName);

                    item.put("score", a.getScore());
                    item.put("totalQuestions", a.getTotalQuestions());
                    item.put("cheatCount", a.getCheatCount());
                    item.put("submittedAt", a.getSubmittedAt() != null ? a.getSubmittedAt().toString() : null);
                    return item;
                })
                .collect(Collectors.toList());
        stats.put("recentActivity", recentActivity);

        // All users for management table
        List<Map<String, Object>> allUsers = userRepository.findAll().stream()
                .map(u -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", u.getId());
                    item.put("name", u.getName());
                    item.put("email", u.getEmail());
                    item.put("role", u.getRole().toString());
                    item.put("enabled", u.getEnabled());
                    item.put("collegeId", u.getCollegeId());
                    item.put("createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : null);
                    item.put("profilePictureUrl", u.getProfilePictureUrl());
                    return item;
                })
                .collect(Collectors.toList());
        stats.put("allUsers", allUsers);

        return stats;
    }

    // 📋 Get all pending (disabled) faculty accounts
    @GetMapping("/pending-faculty")
    public List<Map<String, Object>> getPendingFaculty() {
        return userRepository.findByRoleAndEnabled(Role.FACULTY, false)
                .stream()
                .map(user -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", user.getId());
                    map.put("name", user.getName());
                    map.put("email", user.getEmail());
                    map.put("createdAt", user.getCreatedAt());
                    map.put("profilePictureUrl", user.getProfilePictureUrl());
                    return map;
                })
                .collect(Collectors.toList());
    }

    // ✅ Approve a faculty account
    @PutMapping("/approve/{userId}")
    public ResponseEntity<String> approveFaculty(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.FACULTY) {
            return ResponseEntity.badRequest().body("User is not a faculty member");
        }

        user.setEnabled(true);
        userRepository.save(user);
        return ResponseEntity.ok("Faculty account approved successfully");
    }

    // ❌ Reject (delete) a faculty account
    @DeleteMapping("/reject/{userId}")
    public ResponseEntity<String> rejectFaculty(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.FACULTY) {
            return ResponseEntity.badRequest().body("User is not a faculty member");
        }

        userRepository.delete(user);
        return ResponseEntity.ok("Faculty account rejected and removed");
    }
}