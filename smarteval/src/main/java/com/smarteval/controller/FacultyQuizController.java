package com.smarteval.controller;

import com.smarteval.dto.QuizAnalyticsResponse;
import com.smarteval.dto.QuizRequest;
import com.smarteval.dto.QuizResponse;
import com.smarteval.service.QuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faculty/quizzes")
@RequiredArgsConstructor
public class FacultyQuizController {

    private final QuizService quizService;

    @PostMapping
    public QuizResponse createQuiz(@RequestBody QuizRequest request,
            Authentication authentication) {

        String email = authentication.getName();
        return quizService.createQuiz(request, email);
    }

    @GetMapping
    public List<QuizResponse> getAllQuizzes() {
        return quizService.getAllQuizzes();
    }

    @GetMapping("/{quizId}/stats")
    public ResponseEntity<QuizAnalyticsResponse> getQuizStats(@PathVariable Long quizId) {
        return ResponseEntity.ok(quizService.getQuizAnalytics(quizId));
    }

    @GetMapping("/{quizId}/export")
    public ResponseEntity<byte[]> exportQuizResults(@PathVariable Long quizId) {
        QuizAnalyticsResponse analytics = quizService.getQuizAnalytics(quizId);

        StringBuilder csv = new StringBuilder();
        csv.append("Student Name,Score,Cheat Incidents,Submitted At\n");

        for (var student : analytics.getStudents()) {
            csv.append(String.format("\"%s\",%d,%d,\"%s\"\n",
                    student.getName() != null ? student.getName().replace("\"", "\"\"") : "Unknown",
                    student.getScore(),
                    student.getIncidents(),
                    student.getSubmittedAt() != null ? student.getSubmittedAt().toString() : "N/A"));
        }

        byte[] output = csv.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.set(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"quiz_" + quizId + "_results.csv\"");
        headers.set(org.springframework.http.HttpHeaders.CONTENT_TYPE, "text/csv");

        return ResponseEntity.ok()
                .headers(headers)
                .body(output);
    }
}