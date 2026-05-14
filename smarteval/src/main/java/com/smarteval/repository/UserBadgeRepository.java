package com.smarteval.repository;

import com.smarteval.entity.UserBadge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserBadgeRepository extends JpaRepository<UserBadge, Long> {
    List<UserBadge> findByUserIdOrderByAwardedAtDesc(Long userId);

    boolean existsByUserIdAndBadgeName(Long userId, String badgeName);
}
