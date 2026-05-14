package com.smarteval.repository;

import com.smarteval.entity.Role;
import com.smarteval.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    List<User> findByRoleAndEnabled(Role role, Boolean enabled);

    long countByRole(Role role);

    List<User> findByRole(Role role);
}