package com.smarteval.repository;

import com.smarteval.entity.DraftAnswer;
import com.smarteval.entity.Question;
import com.smarteval.entity.Quiz;
import com.smarteval.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DraftAnswerRepository extends JpaRepository<DraftAnswer, Long> {
    Optional<DraftAnswer> findByStudentAndQuizAndQuestion(User student, Quiz quiz, Question question);

    List<DraftAnswer> findByStudentAndQuiz(User student, Quiz quiz);

    void deleteByStudentAndQuiz(User student, Quiz quiz);
}
