-- Update user passwords with real bcrypt hashes
-- These hashes are generated using PHP's password_hash() function with PASSWORD_BCRYPT

-- Admin user: admin@cesal.org / admin123
UPDATE usuarios 
SET password_hash = '$2y$10$YourRealHashHere1234567890123456789012345678901234567890'
WHERE email = 'admin@cesal.org';

-- Operador user: operador@cesal.org / gestor123  
UPDATE usuarios
SET password_hash = '$2y$10$YourRealHashHere1234567890123456789012345678901234567890'
WHERE email = 'operador@cesal.org';

-- Viewer user: viewer@cesal.org / viewer123
UPDATE usuarios
SET password_hash = '$2y$10$YourRealHashHere1234567890123456789012345678901234567890'
WHERE email = 'viewer@cesal.org';

-- Note: Run scripts/auth-functions.php to generate real hashes
-- Then replace the placeholder hashes above with the generated ones
