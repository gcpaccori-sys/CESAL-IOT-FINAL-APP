<?php
/**
 * Authentication Helper Functions for CESAL IoT Dashboard
 * Provides password hashing and verification using PHP's password_hash
 */

/**
 * Hash a password using bcrypt
 * @param string $password Plain text password
 * @return string Hashed password
 */
function hashPassword($password) {
    return password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);
}

/**
 * Verify a password against a hash
 * @param string $password Plain text password
 * @param string $hash Hashed password from database
 * @return bool True if password matches
 */
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

/**
 * Generate real password hashes for demo users
 * Run this script to get proper hashes for your database
 */
function generateDemoHashes() {
    $passwords = [
        'admin123' => 'Admin password',
        'gestor123' => 'Gestor password',
        'viewer123' => 'Viewer password'
    ];
    
    echo "-- Password Hashes for CESAL Users\n";
    echo "-- Generated: " . date('Y-m-d H:i:s') . "\n\n";
    
    foreach ($passwords as $password => $description) {
        $hash = hashPassword($password);
        echo "-- $description ($password)\n";
        echo "'$hash'\n\n";
    }
}

// If running this script directly, generate hashes
if (php_sapi_name() === 'cli') {
    generateDemoHashes();
}

/**
 * Example usage in login endpoint:
 * 
 * // Get user from database
 * $user = getUserByEmail($email);
 * 
 * // Verify password
 * if (verifyPassword($password, $user['password_hash'])) {
 *     // Password correct, create session/token
 *     return loginSuccess($user);
 * } else {
 *     // Password incorrect
 *     return loginFailed();
 * }
 */
?>
