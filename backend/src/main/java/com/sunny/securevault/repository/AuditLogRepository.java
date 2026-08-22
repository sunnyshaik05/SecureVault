package com.sunny.securevault.repository;

import com.sunny.securevault.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // =========================================================
    // USER LOGIN STATISTICS
    // =========================================================

    long countByPerformedByAndActionAndSuccessFalse(
            String performedBy,
            String action
    );

    long countByPerformedByAndActionAndSuccessTrue(
            String performedBy,
            String action
    );

    // =========================================================
    // LOGIN ACTIVITY
    // =========================================================

    List<AuditLog> findByPerformedByAndActionOrderByTimestampDesc(
            String performedBy,
            String action
    );

    List<AuditLog> findTop5ByPerformedByAndActionOrderByTimestampDesc(
            String performedBy,
            String action
    );

    // =========================================================
    // USER AUDIT HISTORY
    // =========================================================

    List<AuditLog> findByPerformedByOrderByTimestampDesc(
            String performedBy
    );

    List<AuditLog> findTop5ByPerformedByOrderByTimestampDesc(
            String performedBy
    );

    // =========================================================
    // ALL AUDIT HISTORY
    // ADMIN ONLY
    // =========================================================

    List<AuditLog> findAllByOrderByTimestampDesc();

    // =========================================================
    // SECURITY ALERTS
    // =========================================================

    List<AuditLog> findBySecurityAlertTrueOrderByTimestampDesc();

    List<AuditLog> findBySecurityAlertTrueAndTimestampAfterOrderByTimestampDesc(
            LocalDateTime timestamp
    );

    // =========================================================
    // LOGIN STATISTICS - ALL USERS
    // =========================================================

    long countByActionAndSuccessFalse(
            String action
    );

    long countByActionAndSuccessTrue(
            String action
    );
}