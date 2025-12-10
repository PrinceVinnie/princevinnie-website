<?php
// CMS Configuration

// Auto-fix permissions on every load (InfinityFree workaround)
if (file_exists(__DIR__ . '/auto-fix.php')) {
    require_once __DIR__ . '/auto-fix.php';
}

define('BASE_PATH', dirname(__DIR__));
define('DATA_PATH', BASE_PATH . DIRECTORY_SEPARATOR . 'data');
define('CONTENT_FILE', DATA_PATH . DIRECTORY_SEPARATOR . 'content.json');
define('SETTINGS_FILE', DATA_PATH . DIRECTORY_SEPARATOR . 'settings.json');
define('UPLOAD_PATH', BASE_PATH . DIRECTORY_SEPARATOR . 'uploads');
define('SESSION_LIFETIME', 3600);

// Security settings - must be set before session_start()
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_secure', '1'); // HTTPS required
}

// Error reporting (disabled in production for security)
error_reporting(0);
ini_set('display_errors', '0');

// Helper function to read JSON file
function readJsonFile($filepath) {
    if (!file_exists($filepath)) {
        return null;
    }
    $content = file_get_contents($filepath);
    return json_decode($content, true);
}

// Helper function to write JSON file
function writeJsonFile($filepath, $data) {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return file_put_contents($filepath, $json) !== false;
}

// Helper function to send JSON response
function sendJsonResponse($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit();
}

// Helper function to get POST data
function getJsonInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true);
}

// CSRF Token functions
function generateCsrfToken() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrfToken($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

// Sanitize input
function sanitizeInput($data) {
    if (is_array($data)) {
        return array_map('sanitizeInput', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

// Check if user is logged in
function isLoggedIn() {
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

// Require authentication
function requireAuth() {
    if (!isLoggedIn()) {
        sendJsonResponse(['error' => 'Authentication required'], 401);
    }
}
