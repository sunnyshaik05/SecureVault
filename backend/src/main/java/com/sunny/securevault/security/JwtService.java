package com.sunny.securevault.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String SECRET_KEY;

    // =========================================================
    // SIGNING KEY
    // =========================================================

    private Key getSignInKey() {

        byte[] keyBytes =
                Decoders.BASE64.decode(SECRET_KEY);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    // =========================================================
    // GENERATE JWT
    // =========================================================

    public String generateToken(
            String username,
            String role) {

        return Jwts.builder()

                // -------------------------------------------------
                // USER EMAIL
                // -------------------------------------------------

                .setSubject(username)

                // -------------------------------------------------
                // USER ROLE
                // -------------------------------------------------

                .claim("role", role)

                // -------------------------------------------------
                // ISSUED AT
                // -------------------------------------------------

                .setIssuedAt(new Date())

                // -------------------------------------------------
                // EXPIRATION
                // 1 hour
                // -------------------------------------------------

                .setExpiration(
                        new Date(
                                System.currentTimeMillis()
                                        + 1000 * 60 * 60
                        )
                )

                // -------------------------------------------------
                // SIGN TOKEN
                // -------------------------------------------------

                .signWith(
                        getSignInKey(),
                        SignatureAlgorithm.HS256
                )

                .compact();
    }

    // =========================================================
    // EXTRACT USERNAME / EMAIL
    // =========================================================

    public String extractUsername(String token) {

        return extractAllClaims(token)
                .getSubject();
    }

    // =========================================================
    // EXTRACT ROLE
    // =========================================================

    public String extractRole(String token) {

        return extractAllClaims(token)
                .get("role", String.class);
    }

    // =========================================================
    // EXTRACT ALL CLAIMS
    // =========================================================

    private Claims extractAllClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(getSignInKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // =========================================================
    // CHECK TOKEN EXPIRATION
    // =========================================================

    private boolean isTokenExpired(String token) {

        return extractAllClaims(token)
                .getExpiration()
                .before(new Date());
    }

    // =========================================================
    // VALIDATE TOKEN
    // =========================================================

    public boolean validateToken(
            String token,
            String username) {

        return extractUsername(token)
                .equals(username)

                && !isTokenExpired(token);
    }
}