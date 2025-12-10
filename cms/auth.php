<?php
require_once 'config.php';

// Start session after config loads (which sets session ini settings)
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// CORS settings for local development
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

// Login
if ($method === 'POST' && $action === 'login') {
    $input = getJsonInput();
    $username = isset($input['username']) ? $input['username'] : '';
    $password = isset($input['password']) ? $input['password'] : '';
    
    // Rate limiting
    if (!isset($_SESSION['login_attempts'])) {
        $_SESSION['login_attempts'] = 0;
        $_SESSION['last_attempt'] = time();
    }
    
    if ($_SESSION['login_attempts'] >= 5) {
        $timeDiff = time() - $_SESSION['last_attempt'];
        if ($timeDiff < 900) { // 15 minutes lockout
            sendJsonResponse([
                'success' => false,
                'error' => 'Too many login attempts. Please try again in ' . (900 - $timeDiff) . ' seconds.'
            ], 429);
        } else {
            $_SESSION['login_attempts'] = 0;
        }
    }
    
    // Load settings
    $settings = readJsonFile(SETTINGS_FILE);
    
    if (!$settings) {
        sendJsonResponse(['success' => false, 'error' => 'Configuration error'], 500);
    }
    
    // Verify credentials
    if ($username === $settings['admin']['username'] && 
        password_verify($password, $settings['admin']['password'])) {
        
        // Successful login
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['username'] = $username;
        $_SESSION['login_time'] = time();
        $_SESSION['login_attempts'] = 0;
        
        generateCsrfToken();
        
        sendJsonResponse([
            'success' => true,
            'message' => 'Login successful',
            'csrf_token' => $_SESSION['csrf_token']
        ]);
    } else {
        // Failed login
        $_SESSION['login_attempts']++;
        $_SESSION['last_attempt'] = time();
        
        sendJsonResponse([
            'success' => false,
            'error' => 'Invalid credentials'
        ], 401);
    }
}

// Logout
if ($method === 'POST' && $action === 'logout') {
    session_destroy();
    sendJsonResponse(['success' => true, 'message' => 'Logged out successfully']);
}

// Check session
if ($method === 'GET' && $action === 'check') {
    if (isLoggedIn()) {
        sendJsonResponse([
            'authenticated' => true,
            'username' => isset($_SESSION['username']) ? $_SESSION['username'] : '',
            'csrf_token' => generateCsrfToken()
        ]);
    } else {
        sendJsonResponse(['authenticated' => false], 401);
    }
}

// Get CSRF token
if ($method === 'GET' && $action === 'csrf') {
    requireAuth();
    sendJsonResponse(['csrf_token' => generateCsrfToken()]);
}

sendJsonResponse(['error' => 'Invalid request'], 400);
