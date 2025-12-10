<?php
/**
 * Auto-Fix Permissions
 * This runs automatically when the site loads to ensure correct permissions
 */

// Get the data directory path
$dataDir = dirname(__DIR__) . '/data';
$imagesDir = dirname(__DIR__) . '/images';

// Function to create directory if it doesn't exist
function ensureDirectory($path, $perm = 0777) {
    if (!file_exists($path)) {
        @mkdir($path, $perm, true);
    }
    @chmod($path, $perm);
}

// Function to fix file permissions silently
function fixFilePermissions($path, $perm = 0666) {
    if (file_exists($path)) {
        @chmod($path, $perm);
    }
}

// Create and fix directories
ensureDirectory($dataDir, 0777);
ensureDirectory($imagesDir, 0777);

// Fix file permissions if they exist
fixFilePermissions($dataDir . '/content.json', 0666);
fixFilePermissions($dataDir . '/settings.json', 0666);
fixFilePermissions($dataDir . '/.htaccess', 0644);

// No output needed - this runs silently
return true;
