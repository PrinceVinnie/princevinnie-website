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
$endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';

// Public endpoints (no authentication required)
$publicEndpoints = ['get-content', 'get-settings-public'];

// Check authentication for protected endpoints
if (!in_array($endpoint, $publicEndpoints)) {
    requireAuth();
}

// GET all content
if ($method === 'GET' && $endpoint === 'get-content') {
    // Check if file exists and is readable
    if (!file_exists(CONTENT_FILE)) {
        sendJsonResponse([
            'success' => false, 
            'error' => 'Content file does not exist',
            'path' => CONTENT_FILE,
            'debug' => [
                'data_dir_exists' => file_exists(DATA_PATH),
                'data_dir_readable' => is_readable(DATA_PATH),
                'content_file_path' => CONTENT_FILE
            ]
        ], 500);
    }
    
    if (!is_readable(CONTENT_FILE)) {
        sendJsonResponse([
            'success' => false, 
            'error' => 'Content file exists but is not readable',
            'path' => CONTENT_FILE,
            'debug' => [
                'file_permissions' => substr(sprintf('%o', fileperms(CONTENT_FILE)), -4),
                'file_owner' => function_exists('posix_getpwuid') ? posix_getpwuid(fileowner(CONTENT_FILE)) : 'unknown'
            ]
        ], 500);
    }
    
    $content = readJsonFile(CONTENT_FILE);
    if ($content) {
        sendJsonResponse(['success' => true, 'data' => $content]);
    } else {
        sendJsonResponse([
            'success' => false, 
            'error' => 'Failed to parse content file',
            'debug' => [
                'json_error' => json_last_error_msg(),
                'file_size' => filesize(CONTENT_FILE)
            ]
        ], 500);
    }
}

// GET specific section
if ($method === 'GET' && $endpoint === 'get-section') {
    $section = isset($_GET['section']) ? $_GET['section'] : '';
    $content = readJsonFile(CONTENT_FILE);
    
    if ($content && isset($content[$section])) {
        sendJsonResponse(['success' => true, 'data' => $content[$section]]);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Section not found'], 404);
    }
}

// UPDATE content section
if ($method === 'POST' && $endpoint === 'update-section') {
    $input = getJsonInput();
    $section = isset($input['section']) ? $input['section'] : '';
    $data = isset($input['data']) ? $input['data'] : null;
    
    if (!$section || $data === null) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid input'], 400);
    }
    
    $content = readJsonFile(CONTENT_FILE);
    $content[$section] = $data;
    
    if (writeJsonFile(CONTENT_FILE, $content)) {
        sendJsonResponse(['success' => true, 'message' => 'Section updated successfully']);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to update section'], 500);
    }
}

// ADD item to array section (experience, education, projects, etc.)
if ($method === 'POST' && $endpoint === 'add-item') {
    $input = getJsonInput();
    $section = isset($input['section']) ? $input['section'] : '';
    $item = isset($input['item']) ? $input['item'] : null;
    
    if (!$section || $item === null) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid input'], 400);
    }
    
    $content = readJsonFile(CONTENT_FILE);
    
    if (!isset($content[$section]) || !is_array($content[$section])) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid section'], 400);
    }
    
    // Generate ID if not present
    if (!isset($item['id'])) {
        $maxId = 0;
        foreach ($content[$section] as $existingItem) {
            if (isset($existingItem['id']) && $existingItem['id'] > $maxId) {
                $maxId = $existingItem['id'];
            }
        }
        $item['id'] = $maxId + 1;
    }
    
    $content[$section][] = $item;
    
    if (writeJsonFile(CONTENT_FILE, $content)) {
        sendJsonResponse(['success' => true, 'message' => 'Item added successfully', 'id' => $item['id']]);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to add item'], 500);
    }
}

// UPDATE item in array section
if ($method === 'POST' && $endpoint === 'update-item') {
    $input = getJsonInput();
    $section = isset($input['section']) ? $input['section'] : '';
    $itemId = isset($input['id']) ? $input['id'] : null;
    $item = isset($input['item']) ? $input['item'] : null;
    
    if (!$section || $itemId === null || $item === null) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid input'], 400);
    }
    
    $content = readJsonFile(CONTENT_FILE);
    
    if (!isset($content[$section]) || !is_array($content[$section])) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid section'], 400);
    }
    
    $found = false;
    foreach ($content[$section] as $index => $existingItem) {
        if (isset($existingItem['id']) && $existingItem['id'] == $itemId) {
            $content[$section][$index] = array_merge($existingItem, $item);
            $found = true;
            break;
        }
    }
    
    if (!$found) {
        sendJsonResponse(['success' => false, 'error' => 'Item not found'], 404);
    }
    
    if (writeJsonFile(CONTENT_FILE, $content)) {
        sendJsonResponse(['success' => true, 'message' => 'Item updated successfully']);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to update item'], 500);
    }
}

// DELETE item from array section
if ($method === 'POST' && $endpoint === 'delete-item') {
    $input = getJsonInput();
    $section = isset($input['section']) ? $input['section'] : '';
    $itemId = isset($input['id']) ? $input['id'] : null;
    
    if (!$section || $itemId === null) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid input'], 400);
    }
    
    $content = readJsonFile(CONTENT_FILE);
    
    if (!isset($content[$section]) || !is_array($content[$section])) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid section'], 400);
    }
    
    $newArray = array_filter($content[$section], function($item) use ($itemId) {
        return !isset($item['id']) || $item['id'] != $itemId;
    });
    
    $content[$section] = array_values($newArray);
    
    if (writeJsonFile(CONTENT_FILE, $content)) {
        sendJsonResponse(['success' => true, 'message' => 'Item deleted successfully']);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to delete item'], 500);
    }
}

// GET public settings
if ($method === 'GET' && $endpoint === 'get-settings-public') {
    $settings = readJsonFile(SETTINGS_FILE);
    if ($settings) {
        // Only return public settings
        $publicSettings = [
            'site' => isset($settings['site']) ? $settings['site'] : [],
            'features' => isset($settings['features']) ? $settings['features'] : []
        ];
        sendJsonResponse(['success' => true, 'data' => $publicSettings]);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to load settings'], 500);
    }
}

// UPDATE settings
if ($method === 'POST' && $endpoint === 'update-settings') {
    $input = getJsonInput();
    $settings = readJsonFile(SETTINGS_FILE);
    
    // Update only site and features settings (not admin credentials)
    if (isset($input['site'])) {
        $settings['site'] = $input['site'];
    }
    if (isset($input['features'])) {
        $settings['features'] = $input['features'];
    }
    
    if (writeJsonFile(SETTINGS_FILE, $settings)) {
        sendJsonResponse(['success' => true, 'message' => 'Settings updated successfully']);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to update settings'], 500);
    }
}

// File upload
if ($method === 'POST' && $endpoint === 'upload-file') {
    if (!isset($_FILES['file'])) {
        sendJsonResponse(['success' => false, 'error' => 'No file uploaded'], 400);
    }
    
    $file = $_FILES['file'];
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    $maxSize = 5 * 1024 * 1024; // 5MB
    
    if ($file['error'] !== UPLOAD_ERR_OK) {
        sendJsonResponse(['success' => false, 'error' => 'Upload error'], 400);
    }
    
    if (!in_array($file['type'], $allowedTypes)) {
        sendJsonResponse(['success' => false, 'error' => 'Invalid file type'], 400);
    }
    
    if ($file['size'] > $maxSize) {
        sendJsonResponse(['success' => false, 'error' => 'File too large'], 400);
    }
    
    // Create uploads directory if it doesn't exist
    if (!is_dir(UPLOAD_PATH)) {
        mkdir(UPLOAD_PATH, 0755, true);
    }
    
    $filename = uniqid() . '_' . basename($file['name']);
    $destination = UPLOAD_PATH . '/' . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $destination)) {
        sendJsonResponse([
            'success' => true,
            'filename' => $filename,
            'path' => 'uploads/' . $filename
        ]);
    } else {
        sendJsonResponse(['success' => false, 'error' => 'Failed to save file'], 500);
    }
}

sendJsonResponse(['error' => 'Invalid endpoint'], 400);
