package com.smarteval.repository;

import com.smarteval.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    Optional<QuizAttempt> findByStudentIdAndQuizId(Long studentId, Long quizId);

    List<QuizAttempt> findByStudentId(Long studentId);

    List<QuizAttempt> findByQuizIdOrderByScoreDesc(Long quizId);

    List<QuizAttempt> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    // 🏆 Global Leaderboard: aggregate scores across all quizzes per student
    @Query("SELECT qa.studentId, u.name, AVG(qa.score), COUNT(qa.id), SUM(qa.score), u.profilePictureUrl " +
            "FROM QuizAttempt qa JOIN User u ON qa.studentId = u.id " +
            "GROUP BY qa.studentId, u.name, u.profilePictureUrl " +
            "ORDER BY SUM(qa.score) DESC")
    List<Object[]> getGlobalLeaderboard();
}