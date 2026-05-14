package com.smarteval.controller;

import com.smarteval.dto.ProfileResponse;
import com.smarteval.dto.ProfileUpdateRequest;
import com.smarteval.dto.QuizResponse;
import com.smarteval.dto.QuizSubmissionRequest;
import com.smarteval.dto.DraftSaveRequest;
import com.smarteval.entity.QuizAttempt;
import com.smarteval.entity.User;
import com.smarteval.entity.UserBadge;
import com.smarteval.dto.BadgeDto;
import com.smarteval.repository.QuizAttemptRepository;
import com.smarteval.repository.UserRepository;
import com.smarteval.repository.UserBadgeRepository;
import com.smarteval.service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import com.smarteval.dto.GlobalLeaderboardEntry;

@RestController
@RequestMapping("/api/student/quizzes")
public class StudentQuizController {

    private final QuizService quizService;
    private final QuizAttemptRepository quizAttemptRepository;
    private final UserRepository userRepository;
    private final UserBadgeRepository userBadgeRepository;

    public StudentQuizController(QuizService quizService, QuizAttemptRepository quizAttemptRepository,
            UserRepository userRepository, UserBadgeRepository userBadgeRepository) {
        this.quizService = quizService;
        this.quizAttemptRepository = quizAttemptRepository;
        this.userRepository = userRepository;
        this.userBadgeRepository = userBadgeRepository;
    }

    // ✅ Get all quizzes
    @GetMapping
    public List<QuizResponse> getAllQuizzes() {
        return quizService.getAllQuizzes();
    }

    // ✅ Get quiz by ID
    @GetMapping("/{quizId}")
    public QuizResponse getQuizById(@PathVariable Long quizId) {
        return quizService.getQuizById(quizId);
    }

    // ✅ Submit quiz
    @PostMapping("/submit")
    public ResponseEntity<Integer> submitQuiz(
            @RequestBody QuizSubmissionRequest request,
            Authentication authentication) {

        int score = quizService.submitQuiz(request, authentication.getName());
        return ResponseEntity.ok(score);
    }

    // ✅ Result history
    @GetMapping("/history")
    public ResponseEntity<List<QuizAttempt>> getHistory(
            Authentication authentication) {

        return ResponseEntity.ok(
                quizService.getStudentAttempts(authentication.getName()));
    }

    // ✅ Leaderboard (per quiz)
    @GetMapping("/{quizId}/leaderboard")
    public ResponseEntity<List<QuizAttempt>> getLeaderboard(
            @PathVariable Long quizId) {

        return ResponseEntity.ok(
                quizService.getLeaderboard(quizId));
    }

    // 🏆 Global Leaderboard (aggregate across all quizzes)
    @GetMapping("/global-leaderboard")
    public ResponseEntity<List<GlobalLeaderboardEntry>> getGlobalLeaderboard() {
        List<Object[]> results = quizAttemptRepository.getGlobalLeaderboard();

        List<GlobalLeaderboardEntry> leaderboard = results.stream()
                .map(row -> new GlobalLeaderboardEntry(
                        (Long) row[0], // studentId
                        (String) row[1], // studentName
                        (String) row[5], // profilePictureUrl
                        (Double) row[2], // averageScore
                        (Long) row[3], // quizzesAttempted
                        (Long) row[4] // totalScore
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(leaderboard);
    }

    // 👤 Get Profile
    @GetMapping("/profile")
    public ResponseEntity<ProfileResponse> getProfile(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<BadgeDto> badges = userBadgeRepository.findByUserIdOrderByAwardedAtDesc(user.getId())
                .stream()
                .map(b -> BadgeDto.builder()
                        .badgeName(b.getBadgeName())
                        .description(b.getDescription())
                        .iconEmoji(b.getIconEmoji())
                        .awardedAt(b.getAwardedAt())
                        .build())
                .collect(Collectors.toList());

        ProfileResponse response = new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getCollegeId(),
                user.getProfilePictureUrl(),
                user.getCreatedAt() != null ? user.getCreatedAt().toString() : null,
                user.getCreatedAt() != null ? user.getCreatedAt().getYear() + "" : "2024",
                badges);

        return ResponseEntity.ok(response);
    }

    // 👤 Update Profile
    @PutMapping("/profile")
    public ResponseEntity<String> updateProfile(
            @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }
        if (request.getCollegeId() != null) {
            user.setCollegeId(request.getCollegeId());
        }
        if (request.getProfilePictureUrl() != null) {
            user.setProfilePictureUrl(request.getProfilePictureUrl());
        }

        userRepository.save(user);
        return ResponseEntity.ok("Profile updated successfully");
    }

    // 📝 Save Draft Answer (Auto-save)
    @PostMapping("/draft")
    public ResponseEntity<Void> saveDraft(
            @RequestBody DraftSaveRequest request,
            Authentication authentication) {
        quizService.saveDraft(request, authentication.getName());
        return ResponseEntity.ok().build();
    }

    // 📝 Get Draft Answers
    @GetMapping("/{quizId}/drafts")
    public ResponseEntity<java.util.Map<Long, String>> getDrafts(
            @PathVariable Long quizId,
            Authentication authentication) {
        return ResponseEntity.ok(quizService.getDrafts(quizId, authentication.getName()));
    }
}