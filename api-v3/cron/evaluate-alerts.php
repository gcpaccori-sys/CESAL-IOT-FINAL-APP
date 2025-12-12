<?php
/**
 * Cron job para evaluar alertas cada 10 minutos
 * 
 * Configurar en crontab:
 * */10 * * * * /usr/bin/php /path/to/api-v3/cron/evaluate-alerts.php >> /var/log/alert-evaluation.log 2>&1
 */

// Cargar configuración
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../utils/Response.php';
require_once __DIR__ . '/../utils/Validator.php';
require_once __DIR__ . '/../utils/EmailService.php';
require_once __DIR__ . '/../controllers/AlertsController.php';

// Configurar zona horaria
date_default_timezone_set('America/Santiago');

echo "===========================================\n";
echo "Alert Evaluation Cron Job\n";
echo "Started at: " . date('Y-m-d H:i:s') . "\n";
echo "===========================================\n\n";

try {
    // Crear instancia del controlador
    $alertsController = new AlertsController();
    
    // Capturar la salida del método evaluateAlerts
    ob_start();
    $alertsController->evaluateAlerts();
    $output = ob_get_clean();
    
    // Decodificar la respuesta JSON
    $response = json_decode($output, true);
    
    if ($response && isset($response['data'])) {
        $results = $response['data'];
        
        echo "Evaluation Results:\n";
        echo "- Total evaluated: {$results['total_evaluadas']}\n";
        echo "- Conditions met: {$results['condiciones_cumplidas']}\n";
        echo "- Alerts generated: {$results['alertas_generadas']}\n";
        echo "- Emails sent: {$results['emails_enviados']}\n";
        
        if (!empty($results['errores'])) {
            echo "\nErrors:\n";
            foreach ($results['errores'] as $error) {
                echo "- Alert {$error['alerta_nombre']} (ID: {$error['alerta_id']}): {$error['error']}\n";
            }
        }
        
        echo "\n✓ Evaluation completed successfully\n";
    } else {
        echo "✗ Error: Invalid response from evaluation\n";
        echo "Response: " . $output . "\n";
        exit(1);
    }
    
} catch (Exception $e) {
    echo "✗ Fatal error during evaluation:\n";
    echo $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
    exit(1);
}

echo "\n===========================================\n";
echo "Finished at: " . date('Y-m-d H:i:s') . "\n";
echo "===========================================\n";

exit(0);
