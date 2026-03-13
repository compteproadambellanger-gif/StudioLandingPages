-- ============================================================
-- StudioLandingPages Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS `StudioLandingPages`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `StudioLandingPages`;

-- ------------------------------------------------------------
-- Table: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id`            INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    `email`         VARCHAR(255)    NOT NULL,
    `password_hash` VARCHAR(255)    NOT NULL,
    `name`          VARCHAR(150)    NOT NULL DEFAULT '',
    `created_at`    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_users_email` (`email`),
    KEY `idx_users_created_at` (`created_at`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: projects
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `projects` (
    `id`          INT UNSIGNED                      NOT NULL AUTO_INCREMENT,
    `user_id`     INT UNSIGNED                      NOT NULL,
    `name`        VARCHAR(255)                      NOT NULL,
    `slug`        VARCHAR(255)                      NOT NULL,
    `status`      ENUM('draft','published')         NOT NULL DEFAULT 'draft',
    `page_json`   LONGTEXT                          NOT NULL DEFAULT ('[]'),
    `created_at`  DATETIME                          NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  DATETIME                          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_projects_slug` (`slug`),
    KEY `idx_projects_user_id`    (`user_id`),
    KEY `idx_projects_status`     (`status`),
    KEY `idx_projects_updated_at` (`updated_at`),
    CONSTRAINT `fk_projects_user`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table: analytics
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `analytics` (
    `id`          BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    `project_id`  INT UNSIGNED     NOT NULL,
    `visitor_id`  VARCHAR(64)      NOT NULL,
    `ip_hash`     VARCHAR(64)      NOT NULL DEFAULT '',
    `referrer`    VARCHAR(2048)    NOT NULL DEFAULT '',
    `user_agent`  VARCHAR(512)     NOT NULL DEFAULT '',
    `created_at`  DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_analytics_project_id`          (`project_id`),
    KEY `idx_analytics_visitor_id`          (`visitor_id`),
    KEY `idx_analytics_project_created`     (`project_id`, `created_at`),
    KEY `idx_analytics_project_visitor`     (`project_id`, `visitor_id`),
    CONSTRAINT `fk_analytics_project`
        FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Sample seed user (password: "password" bcrypt hashed)
-- Remove in production.
-- ------------------------------------------------------------
INSERT IGNORE INTO `users` (`id`, `email`, `password_hash`, `name`)
VALUES (1,
        'admin@example.com',
        '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        'Admin');
