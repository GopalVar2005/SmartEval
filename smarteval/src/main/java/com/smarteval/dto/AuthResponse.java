package com.smarteval.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String token;
    private String role;
    private String name;
    private String email;
    private String collegeId;
    private String profilePictureUrl;
}