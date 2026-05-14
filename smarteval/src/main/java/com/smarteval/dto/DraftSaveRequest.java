package com.smarteval.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DraftSaveRequest {
    private Long quizId;
    private Long questionId;
    private String selectedOption;
}
