package com.sunny.securevault.specification;

import org.springframework.data.jpa.domain.Specification;

import com.sunny.securevault.entity.Category;
import com.sunny.securevault.entity.Credential;

public class CredentialSpecification {

    public static Specification<Credential> filterCredentials(
            Long userId,
            Category category,
            String title,
            String username,
            String website) {

        return (root, query, criteriaBuilder) -> {

            var predicates = criteriaBuilder.conjunction();

            // Show only active (not deleted) credentials
            predicates = criteriaBuilder.and(
                    predicates,
                    criteriaBuilder.isFalse(root.get("deleted"))
            );

            // Filter by User
            if (userId != null) {
                predicates = criteriaBuilder.and(
                        predicates,
                        criteriaBuilder.equal(
                                root.get("user").get("id"),
                                userId
                        )
                );
            }

            // Filter by Category
            if (category != null) {
                predicates = criteriaBuilder.and(
                        predicates,
                        criteriaBuilder.equal(
                                root.get("category"),
                                category
                        )
                );
            }

            // Filter by Title
            if (title != null && !title.isBlank()) {
                predicates = criteriaBuilder.and(
                        predicates,
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("title")),
                                "%" + title.toLowerCase() + "%"
                        )
                );
            }

            // Filter by Username
            if (username != null && !username.isBlank()) {
                predicates = criteriaBuilder.and(
                        predicates,
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("username")),
                                "%" + username.toLowerCase() + "%"
                        )
                );
            }

            // Filter by Website
            if (website != null && !website.isBlank()) {
                predicates = criteriaBuilder.and(
                        predicates,
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("websiteUrl")),
                                "%" + website.toLowerCase() + "%"
                        )
                );
            }

            return predicates;
        };
    }
}