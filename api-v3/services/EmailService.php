<?php
/**
 * Servicio de envío de emails con branding CESAL
 */

class EmailService {
    private static $instance = null;
    private $db;
    
    private function __construct() {
        $this->db = Database::getInstance();
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Envía email usando el método nativo de PHP
     */
    public function sendEmail($to, $subject, $body, $isHtml = false) {
        try {
            error_log("[EmailService] Attempting to send email to: {$to}");
            
            $headers = [];
            $headers[] = "From: CITE Agroindustrial Apurímac <alertas@citeapurimac.org>";
            $headers[] = "Reply-To: no-reply@citeapurimac.org";
            $headers[] = "X-Mailer: PHP/" . phpversion();
            $headers[] = "MIME-Version: 1.0";
            
            if ($isHtml) {
                $headers[] = "Content-Type: text/html; charset=UTF-8";
                // Asegurarnos de que el body esté bien formateado para HTML
                if (strpos($body, '<!DOCTYPE html>') === false) {
                    $body = $this->wrapInBasicHTML($body, $subject);
                }
            } else {
                $headers[] = "Content-Type: text/plain; charset=UTF-8";
            }
            
            $headerString = implode("\r\n", $headers);
            
            $result = mail($to, $subject, $body, $headerString);
            
            $this->logEmailAttempt($to, $subject, $result, null);
            
            error_log("[EmailService] Email " . ($result ? "sent successfully" : "failed") . " to: {$to}");
            
            return $result;
            
        } catch (Exception $e) {
            error_log("[EmailService] Error sending email: " . $e->getMessage());
            $this->logEmailAttempt($to, $subject, false, $e->getMessage());
            return false;
        }
    }
    
    /**
     * Envía email de alerta con formato especial CESAL
     */
    public function sendAlertEmail($to, $subject, $body, $alertData = []) {
        $htmlBody = $this->formatAlertEmailHTML($subject, $body, $alertData);
        return $this->sendEmail($to, $subject, $htmlBody, true);
    }
    
    /**
     * Formato HTML para emails de alerta - Branding CESAL
     */
    private function formatAlertEmailHTML($subject, $body, $alertData) {
        $cesalGreen = '#348e38';
        $cesalDarkGreen = '#0f4229';
        $cesalLightGreen = '#e8f6e9';
        
        $severityColors = [
            'CRITICAL' => '#dc2626',
            'HIGH' => '#ea580c',
            'MEDIUM' => '#f59e0b',
            'LOW' => '#3b82f6',
            'INFO' => '#6b7280'
        ];
        
        $severityLabels = [
            'CRITICAL' => 'CRÍTICO',
            'HIGH' => 'ALTO',
            'MEDIUM' => 'MEDIO',
            'LOW' => 'BAJO',
            'INFO' => 'INFORMATIVO'
        ];
        
        $severity = $alertData['nivel_severidad'] ?? 'INFO';
        $color = $severityColors[$severity] ?? '#6b7280';
        $severityLabel = $severityLabels[$severity] ?? 'INFORMATIVO';
        
        $additionalInfo = '';
        if (!empty($alertData)) {
            $additionalInfo = "
            <div style='margin: 20px 0; padding: 20px; background: {$cesalLightGreen}; border-radius: 8px; border-left: 4px solid {$color};'>
                <h3 style='margin-top: 0; color: {$cesalDarkGreen}; font-size: 16px;'>Información Detallada de la Alerta</h3>
                <table style='width: 100%; border-collapse: collapse;'>
                    <tr style='border-bottom: 1px solid #d1d5db;'>
                        <td style='padding: 8px 0; font-weight: 600; color: {$cesalDarkGreen};'>Parcela:</td>
                        <td style='padding: 8px 0; color: #1f2937;'>{$alertData['parcela_nombre']} ({$alertData['zona_nombre']})</td>
                    </tr>
                    <tr style='border-bottom: 1px solid #d1d5db;'>
                        <td style='padding: 8px 0; font-weight: 600; color: {$cesalDarkGreen};'>Estación de Monitoreo:</td>
                        <td style='padding: 8px 0; color: #1f2937;'>{$alertData['estacion_nombre']}</td>
                    </tr>
                    <tr style='border-bottom: 1px solid #d1d5db;'>
                        <td style='padding: 8px 0; font-weight: 600; color: {$cesalDarkGreen};'>Sensor Afectado:</td>
                        <td style='padding: 8px 0; color: #1f2937;'>{$alertData['campo_sensor']}</td>
                    </tr>
                    <tr style='border-bottom: 1px solid #d1d5db;'>
                        <td style='padding: 8px 0; font-weight: 600; color: {$cesalDarkGreen};'>Valor Actual:</td>
                        <td style='padding: 8px 0; color: {$color}; font-weight: 700;'>{$alertData['valor_actual']}</td>
                    </tr>
                    <tr>
                        <td style='padding: 8px 0; font-weight: 600; color: {$cesalDarkGreen};'>Umbral Configurado:</td>
                        <td style='padding: 8px 0; color: #1f2937;'>{$alertData['valor_umbral']}</td>
                    </tr>
                </table>
            </div>
            ";
        }
        
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset='UTF-8'>
            <meta name='viewport' content='width=device-width, initial-scale=1.0'>
            <style>
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    line-height: 1.6; 
                    color: #1f2937; 
                    margin: 0; 
                    padding: 20px;
                    background: #f3f4f6;
                }
                .container { 
                    max-width: 600px; 
                    margin: 0 auto; 
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                }
                .header { 
                    background: linear-gradient(135deg, {$cesalGreen} 0%, {$cesalDarkGreen} 100%);
                    color: white; 
                    padding: 30px 20px; 
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 24px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }
                .header .severity {
                    margin: 10px 0 0 0;
                    padding: 8px 16px;
                    background: {$color};
                    display: inline-block;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }
                .content { 
                    padding: 30px 25px; 
                }
                .content h2 {
                    color: {$cesalGreen};
                    margin-top: 0;
                    font-size: 20px;
                    font-weight: 600;
                }
                .alert-body {
                    background: #ffffff;
                    padding: 20px;
                    border-radius: 8px;
                    border: 2px solid {$color};
                    margin: 20px 0;
                    font-size: 15px;
                    line-height: 1.7;
                }
                .footer { 
                    background: {$cesalLightGreen}; 
                    padding: 20px; 
                    text-align: center; 
                    font-size: 12px; 
                    color: {$cesalDarkGreen};
                    border-top: 3px solid {$cesalGreen};
                }
                .footer strong {
                    color: {$cesalDarkGreen};
                    font-size: 13px;
                }
                .footer .logo {
                    margin-bottom: 10px;
                }
                .timestamp {
                    margin-top: 20px;
                    padding-top: 20px;
                    border-top: 1px solid #e5e7eb;
                    font-size: 13px;
                    color: #6b7280;
                    text-align: center;
                }
                .action-required {
                    background: #fef3c7;
                    border-left: 4px solid #f59e0b;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 4px;
                }
                .action-required strong {
                    color: #92400e;
                }
                .cesal-badge {
                    display: inline-block;
                    background: {$cesalGreen};
                    color: white;
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 0.5px;
                    margin-top: 5px;
                }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>🌱 CITE Agroindustrial Apurímac</h1>
                    <p style='margin: 5px 0; font-size: 13px; opacity: 0.9;'>Sistema de Monitoreo IoT</p>
                    <div class='severity'>{$severityLabel}</div>
                </div>
                <div class='content'>
                    <h2>{$subject}</h2>
                    
                    <div class='alert-body'>
                        {$body}
                    </div>
                    
                    {$additionalInfo}
                    
                    <div class='action-required'>
                        <strong>⚠️ Acción Requerida:</strong><br>
                        Le solicitamos revisar esta alerta y tomar las medidas correspondientes según los protocolos establecidos. 
                        Para más información, acceda al panel de control del sistema de monitoreo.
                    </div>
                    
                    <div class='timestamp'>
                        <strong>Fecha y Hora de Generación:</strong><br>
                        " . date('d/m/Y H:i:s') . " (Hora del Sistema)
                    </div>
                </div>
                <div class='footer'>
                    <div class='logo'>
                        <strong style='font-size: 16px; color: {$cesalGreen};'>CESAL</strong>
                        <div class='cesal-badge'>CITE APURÍMAC</div>
                    </div>
                    <p><strong>Sistema de Monitoreo IoT - CITE Agroindustrial Apurímac</strong></p>
                    <p>Este es un mensaje automático generado por el sistema de alertas.</p>
                    <p>Por favor, no responda a este correo electrónico.</p>
                    <p style='margin-top: 10px; font-size: 11px;'>
                        Si tiene consultas, contacte al administrador del sistema.<br>
                        <a href='https://citeapurimac.org' style='color: {$cesalGreen}; text-decoration: none;'>www.citeapurimac.org</a>
                    </p>
                </div>
            </div>
        </body>
        </html>
        ";
    }
    
    /**
     * Envuelve texto simple en HTML básico
     */
    private function wrapInBasicHTML($body, $subject) {
        $cesalGreen = '#348e38';
        return "
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset='UTF-8'>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; padding: 20px; }
                .container { max-width: 600px; margin: 0 auto; }
                .content { background: #f8f9fa; padding: 20px; border-radius: 5px; border-left: 4px solid {$cesalGreen}; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='content'>
                    <h2 style='color: {$cesalGreen};'>{$subject}</h2>
                    " . nl2br(htmlspecialchars($body)) . "
                    <hr>
                    <p><em>Enviado el " . date('d/m/Y H:i:s') . " por el Sistema de Monitoreo CESAL</em></p>
                </div>
            </div>
        </body>
        </html>
        ";
    }
    
    /**
     * Registra intentos de envío de email
     */
    private function logEmailAttempt($to, $subject, $success, $error = null) {
        try {
            $tableExists = $this->db->fetchOne("SHOW TABLES LIKE 'email_logs'");
            
            if (!$tableExists) {
                $conn = $this->db->getConnection();
                $conn->exec("
                    CREATE TABLE IF NOT EXISTS email_logs (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        to_email VARCHAR(255) NOT NULL,
                        subject VARCHAR(255) NOT NULL,
                        success TINYINT(1) DEFAULT 0,
                        error_message TEXT,
                        sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                        INDEX idx_sent_at (sent_at),
                        INDEX idx_success (success)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
                ");
            }
            
            $this->db->insert('email_logs', [
                'to_email' => $to,
                'subject' => $subject,
                'success' => $success ? 1 : 0,
                'error_message' => $error
            ]);
            
        } catch (Exception $e) {
            error_log("[EmailService] Error logging email attempt: " . $e->getMessage());
        }
    }
    
    /**
     * Obtiene estadísticas básicas de envío de emails
     */
    public function getMethodsStats() {
        try {
            $tableExists = $this->db->fetchOne("SHOW TABLES LIKE 'email_logs'");
            
            if (!$tableExists) {
                return [
                    'total_emails' => 0,
                    'successful_emails' => 0,
                    'failed_emails' => 0,
                    'success_rate' => 0,
                    'last_attempt' => 'Nunca',
                    'method' => 'PHP mail()'
                ];
            }
            
            $stats = $this->db->fetchOne("
                SELECT 
                    COUNT(*) as total_emails,
                    SUM(success) as successful_emails,
                    SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) as failed_emails,
                    MAX(sent_at) as last_attempt
                FROM email_logs
            ");
            
            $total = $stats['total_emails'] ?? 0;
            $successful = $stats['successful_emails'] ?? 0;
            $successRate = $total > 0 ? round(($successful / $total) * 100, 2) : 0;
            
            return [
                'total_emails' => $total,
                'successful_emails' => $successful,
                'failed_emails' => $stats['failed_emails'] ?? 0,
                'success_rate' => $successRate,
                'last_attempt' => $stats['last_attempt'] ?? 'Nunca',
                'method' => 'PHP mail() - CESAL'
            ];
            
        } catch (Exception $e) {
            error_log("[EmailService] Error getting stats: " . $e->getMessage());
            return [
                'total_emails' => 0,
                'successful_emails' => 0,
                'failed_emails' => 0,
                'success_rate' => 0,
                'last_attempt' => 'Nunca',
                'method' => 'PHP mail() - CESAL'
            ];
        }
    }
}
