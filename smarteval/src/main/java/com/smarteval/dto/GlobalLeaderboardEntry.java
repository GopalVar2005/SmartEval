package com.smarteval.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class GlobalLeaderboardEntry {
    private Long studentId;
    private String studentName;
    private String profilePictureUrl;
    private Double averageScore;
    private Long quizzesAttempted;
    private Long totalScore;
}
