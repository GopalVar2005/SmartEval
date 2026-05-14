package com.smarteval.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String role;
    private String collegeId;
    private String profilePictureUrl;
    private String createdAt;
    private String memberSince;
    private java.util.List<BadgeDto> achievements;
}
