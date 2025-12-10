<?php
/**
 * Initialization Script
 * Creates necessary folders and files with correct structure
 * Run this ONCE when first deploying to InfinityFree
 */

// Get base directory
$baseDir = dirname(__DIR__);
$dataDir = $baseDir . '/data';
$imagesDir = $baseDir . '/images';

// Create directories if they don't exist
if (!file_exists($dataDir)) {
    mkdir($dataDir, 0777, true);
    chmod($dataDir, 0777);
}

if (!file_exists($imagesDir)) {
    mkdir($imagesDir, 0777, true);
    chmod($imagesDir, 0777);
}

// Create default content.json if it doesn't exist
$contentFile = $dataDir . '/content.json';
if (!file_exists($contentFile)) {
    $defaultContent = json_encode([
        'profile' => [
            'name' => 'Your Name',
            'title' => 'Your Title',
            'email' => 'your@email.com',
            'phone' => '',
            'location' => '',
            'bio' => 'Your bio here',
            'avatar' => 'images/home.png'
        ],
        'skills' => [],
        'experience' => [],
        'education' => [],
        'projects' => [],
        'certifications' => [],
        'documents' => []
    ], JSON_PRETTY_PRINT);
    
    file_put_contents($contentFile, $defaultContent);
    chmod($contentFile, 0666);
}

// Create default settings.json if it doesn't exist
$settingsFile = $dataDir . '/settings.json';
if (!file_exists($settingsFile)) {
    $defaultSettings = json_encode([
        'admin' => [
            'username' => 'admin',
            'password' => '$2y$10$M51sWbESlbo4beXxKwO7OOgIyaBbfZ2q/Tu8Y0YpMIQSAOZeyzbv2'
        ],
        'session' => [
            'timeout' => 3600,
            'max_login_attempts' => 5
        ]
    ], JSON_PRETTY_PRINT);
    
    file_put_contents($settingsFile, $defaultSettings);
    chmod($settingsFile, 0666);
}

// Create .htaccess for data protection
$dataHtaccess = $dataDir . '/.htaccess';
if (!file_exists($dataHtaccess)) {
    file_put_contents($dataHtaccess, "Deny from all");
}

echo json_encode([
    'success' => true,
    'message' => 'Initialization complete!',
    'details' => [
        'data_dir' => file_exists($dataDir) ? 'Created' : 'Already exists',
        'images_dir' => file_exists($imagesDir) ? 'Created' : 'Already exists',
        'content_json' => file_exists($contentFile) ? 'Ready' : 'Created',
        'settings_json' => file_exists($settingsFile) ? 'Ready' : 'Created',
        'data_readable' => is_readable($contentFile) ? 'Yes' : 'No',
        'data_writable' => is_writable($contentFile) ? 'Yes' : 'No'
    ]
]);
