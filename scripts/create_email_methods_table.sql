-- =============================================
-- TABLA PARA CONFIGURAR MÚLTIPLES MÉTODOS DE ENVÍO DE EMAIL
-- =============================================

CREATE TABLE IF NOT EXISTS email_metodos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL COMMENT 'Nombre descriptivo del método',
    tipo ENUM('phpmailer_smtp', 'phpmailer_sendmail', 'mail_nativo', 'smtp_directo', 'api_externa') NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    prioridad INT DEFAULT 1 COMMENT 'Orden de intento (1 = primero)',
    
    -- Configuración SMTP
    smtp_host VARCHAR(255) NULL,
    smtp_port INT NULL DEFAULT 587,
    smtp_secure VARCHAR(10) NULL DEFAULT 'tls' COMMENT 'tls, ssl, o vacío',
    smtp_usuario VARCHAR(255) NULL,
    smtp_password VARCHAR(255) NULL,
    smtp_from_email VARCHAR(255) NULL,
    smtp_from_nombre VARCHAR(255) NULL,
    
    -- Configuración API Externa
    api_url VARCHAR(500) NULL,
    api_key VARCHAR(500) NULL,
    api_metodo VARCHAR(10) NULL DEFAULT 'POST',
    
    -- Estadísticas
    intentos_totales INT DEFAULT 0,
    intentos_exitosos INT DEFAULT 0,
    intentos_fallidos INT DEFAULT 0,
    ultimo_intento TIMESTAMP NULL,
    ultimo_exito TIMESTAMP NULL,
    ultimo_error TEXT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_activo_prioridad (activo, prioridad)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- INSERTAR MÉTODOS DE EMAIL POR DEFECTO
-- =============================================

-- Método 1: PHPMailer con SMTP (Gmail)
INSERT INTO email_metodos (nombre, tipo, activo, prioridad, smtp_host, smtp_port, smtp_secure, smtp_from_email, smtp_from_nombre) VALUES
('PHPMailer SMTP Gmail', 'phpmailer_smtp', FALSE, 1, 'smtp.gmail.com', 587, 'tls', 'noreply@example.com', 'Sistema de Alertas IoT');

-- Método 2: PHPMailer con Sendmail
INSERT INTO email_metodos (nombre, tipo, activo, prioridad, smtp_from_email, smtp_from_nombre) VALUES
('PHPMailer Sendmail', 'phpmailer_sendmail', FALSE, 2, 'noreply@example.com', 'Sistema de Alertas IoT');

-- Método 3: mail() nativo de PHP
INSERT INTO email_metodos (nombre, tipo, activo, prioridad, smtp_from_email, smtp_from_nombre) VALUES
('PHP mail() Nativo', 'mail_nativo', TRUE, 3, 'noreply@example.com', 'Sistema de Alertas IoT');

-- Método 4: SMTP Directo (sin PHPMailer)
INSERT INTO email_metodos (nombre, tipo, activo, prioridad, smtp_host, smtp_port, smtp_from_email, smtp_from_nombre) VALUES
('SMTP Directo', 'smtp_directo', FALSE, 4, 'localhost', 25, 'noreply@example.com', 'Sistema de Alertas IoT');

-- Método 5: API Externa (ejemplo: SendGrid, Mailgun, etc.)
INSERT INTO email_metodos (nombre, tipo, activo, prioridad, api_url, api_metodo, smtp_from_email, smtp_from_nombre) VALUES
('API Externa', 'api_externa', FALSE, 5, 'https://api.example.com/send', 'POST', 'noreply@example.com', 'Sistema de Alertas IoT');
