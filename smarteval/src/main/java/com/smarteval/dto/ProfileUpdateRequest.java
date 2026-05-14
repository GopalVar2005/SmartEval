package com.smarteval.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProfileUpdateRequest {
    private String name;
    private String collegeId;
    private String profilePictureUrl;
}
