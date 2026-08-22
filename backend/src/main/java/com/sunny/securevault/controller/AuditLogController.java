package com.sunny.securevault.controller;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.sunny.securevault.entity.AuditLog;
import com.sunny.securevault.repository.AuditLogRepository;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/audit")
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("dd/MM/yyyy hh:mm:ss a");

    public AuditLogController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    // =========================================================
    // AUDIT HISTORY
    //
    // ADMIN  -> ALL USERS
    // USER   -> ONLY HIS/HER OWN LOGS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<AuditLog>> getAuditLogs(
            Authentication authentication) {

        String email = authentication.getName();

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );

        if (isAdmin) {

            return ResponseEntity.ok(
                    auditLogRepository.findAllByOrderByTimestampDesc()
            );
        }

        return ResponseEntity.ok(
                auditLogRepository
                        .findByPerformedByOrderByTimestampDesc(email)
        );
    }

    // =========================================================
    // USER AUDIT HISTORY - TOP 5
    // =========================================================

    @GetMapping("/user/{email}")
    public ResponseEntity<List<AuditLog>> getUserAuditLogs(
            @PathVariable String email) {

        return ResponseEntity.ok(
                auditLogRepository
                        .findTop5ByPerformedByOrderByTimestampDesc(email)
        );
    }

    // =========================================================
    // LOGIN ACTIVITY
    // =========================================================

    @GetMapping("/login-activity/{email}")
    public ResponseEntity<List<AuditLog>> getLoginActivity(
            @PathVariable String email) {

        return ResponseEntity.ok(
                auditLogRepository
                        .findByPerformedByAndActionOrderByTimestampDesc(
                                email,
                                "LOGIN"
                        )
        );
    }

    // =========================================================
    // SECURITY ALERTS
    // =========================================================

    @GetMapping("/security-alerts")
    public ResponseEntity<List<AuditLog>> getSecurityAlerts() {

        return ResponseEntity.ok(
                auditLogRepository
                        .findBySecurityAlertTrueOrderByTimestampDesc()
        );
    }

    // =========================================================
    // DOWNLOAD CSV
    // ADMIN -> ALL
    // USER  -> OWN LOGS
    // =========================================================

    @GetMapping("/download/csv")
    public ResponseEntity<byte[]> downloadCsv(
            Authentication authentication) {

        List<AuditLog> logs = getLogsForCurrentUser(authentication);

        StringBuilder csv = new StringBuilder();

        csv.append("ID,Action,Entity Type,Entity ID,Performed By,")
                .append("Success,IP Address,Device Info,Risk Level,")
                .append("Security Alert,Alert Message,Timestamp")
                .append("\n");

        for (AuditLog log : logs) {

            csv.append(csvValue(log.getId()))
                    .append(",")
                    .append(csvValue(log.getAction()))
                    .append(",")
                    .append(csvValue(log.getEntityType()))
                    .append(",")
                    .append(csvValue(log.getEntityId()))
                    .append(",")
                    .append(csvValue(log.getPerformedBy()))
                    .append(",")
                    .append(csvValue(log.isSuccess()))
                    .append(",")
                    .append(csvValue(log.getIpAddress()))
                    .append(",")
                    .append(csvValue(log.getDeviceInfo()))
                    .append(",")
                    .append(csvValue(
                            log.getRiskLevel() != null
                                    ? log.getRiskLevel().name()
                                    : ""
                    ))
                    .append(",")
                    .append(csvValue(log.isSecurityAlert()))
                    .append(",")
                    .append(csvValue(log.getAlertMessage()))
                    .append(",")
                    .append(csvValue(
                            log.getTimestamp() != null
                                    ? log.getTimestamp()
                                    .format(DATE_FORMATTER)
                                    : ""
                    ))
                    .append("\n");
        }

        byte[] data = csv.toString()
                .getBytes(java.nio.charset.StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=securevault-audit-logs.csv"
                )
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
    }

    // =========================================================
    // DOWNLOAD PDF
    // ADMIN -> ALL
    // USER  -> OWN LOGS
    // =========================================================

    @GetMapping("/download/pdf")
    public ResponseEntity<byte[]> downloadPdf(
            Authentication authentication)
            throws IOException, DocumentException {

        List<AuditLog> logs = getLogsForCurrentUser(authentication);

        ByteArrayOutputStream outputStream =
                new ByteArrayOutputStream();

        Document document = new Document(
                com.lowagie.text.PageSize.A4.rotate()
        );

        PdfWriter.getInstance(document, outputStream);

        document.open();

        Font titleFont = FontFactory.getFont(
                FontFactory.HELVETICA_BOLD,
                18
        );

        Paragraph title = new Paragraph(
                "SecureVault - Audit Logs",
                titleFont
        );

        title.setSpacingAfter(15);

        document.add(title);

        PdfPTable table = new PdfPTable(8);

        table.setWidthPercentage(100);

        table.setWidths(new float[]{
                0.5f,
                1.0f,
                1.1f,
                1.5f,
                1.2f,
                1.0f,
                1.3f,
                1.7f
        });

        addHeaderCell(table, "ID");
        addHeaderCell(table, "Action");
        addHeaderCell(table, "Entity");
        addHeaderCell(table, "User");
        addHeaderCell(table, "Status");
        addHeaderCell(table, "Risk");
        addHeaderCell(table, "IP Address");
        addHeaderCell(table, "Timestamp");

        for (AuditLog log : logs) {

            addCell(
                    table,
                    log.getId() != null
                            ? String.valueOf(log.getId())
                            : ""
            );

            addCell(table, log.getAction());

            addCell(table, log.getEntityType());

            addCell(table, log.getPerformedBy());

            addCell(
                    table,
                    log.isSuccess()
                            ? "SUCCESS"
                            : "FAILED"
            );

            addCell(
                    table,
                    log.getRiskLevel() != null
                            ? log.getRiskLevel().name()
                            : ""
            );

            addCell(table, log.getIpAddress());

            addCell(
                    table,
                    log.getTimestamp() != null
                            ? log.getTimestamp()
                            .format(DATE_FORMATTER)
                            : ""
            );
        }

        document.add(table);

        Paragraph footer = new Paragraph(
                "\nTotal Audit Records: " + logs.size()
        );

        footer.setSpacingBefore(10);

        document.add(footer);

        document.close();

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=securevault-audit-logs.pdf"
                )
                .contentType(MediaType.APPLICATION_PDF)
                .body(outputStream.toByteArray());
    }

    // =========================================================
    // GET LOGS FOR CURRENT USER
    // =========================================================

    private List<AuditLog> getLogsForCurrentUser(
            Authentication authentication) {

        String email = authentication.getName();

        boolean isAdmin = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                );

        if (isAdmin) {
            return auditLogRepository
                    .findAllByOrderByTimestampDesc();
        }

        return auditLogRepository
                .findByPerformedByOrderByTimestampDesc(email);
    }

    // =========================================================
    // CSV VALUE HELPER
    // =========================================================

    private String csvValue(Object value) {

        if (value == null) {
            return "";
        }

        String text = String.valueOf(value);

        text = text.replace("\"", "\"\"");

        return "\"" + text + "\"";
    }

    // =========================================================
    // PDF HEADER HELPER
    // =========================================================

    private void addHeaderCell(
            PdfPTable table,
            String value) {

        Font font = FontFactory.getFont(
                FontFactory.HELVETICA_BOLD,
                9
        );

        PdfPCell cell = new PdfPCell(
                new Phrase(value, font)
        );

        cell.setPadding(5);

        table.addCell(cell);
    }

    // =========================================================
    // PDF NORMAL CELL HELPER
    // =========================================================

    private void addCell(
            PdfPTable table,
            String value) {

        Font font = FontFactory.getFont(
                FontFactory.HELVETICA,
                8
        );

        PdfPCell cell = new PdfPCell(
                new Phrase(
                        value != null ? value : "",
                        font
                )
        );

        cell.setPadding(4);

        table.addCell(cell);
    }
}