package com.smarteval.repository;

import com.smarteval.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @Query("SELECT q FROM Question q WHERE LOWER(q.difficulty) = LOWER(:difficulty)")
    List<Question> findByDifficultyIgnoreCase(@Param("difficulty") String difficulty);

    @Query("SELECT q FROM Question q WHERE LOWER(q.subject) = LOWER(:subject)")
    List<Question> findBySubjectIgnoreCase(@Param("subject") String subject);

    @Query("SELECT q FROM Question q WHERE LOWER(q.difficulty) = LOWER(:difficulty) AND LOWER(q.subject) = LOWER(:subject)")
    List<Question> findByDifficultyAndSubjectIgnoreCase(@Param("difficulty") String difficulty,
            @Param("subject") String subject);
}