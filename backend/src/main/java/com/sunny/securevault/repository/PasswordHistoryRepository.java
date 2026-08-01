package com.sunny.securevault.repository;

import com.sunny.securevault.entity.Credential;
import com.sunny.securevault.entity.PasswordHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PasswordHistoryRepository extends JpaRepository<PasswordHistory, Long> {

    List<PasswordHistory> findTop5ByCredentialOrderByVersionDesc(Credential credential);

    PasswordHistory findTopByCredentialOrderByVersionDesc(Credential credential);

    void deleteByCredential(Credential credential);

}