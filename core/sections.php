<?php
session_start();
require 'db.php';
header('Content-Type: application/json');

$action = $_GET['action'] ?? '';

// ----- GET SECTION -----
if ($action === 'get') {
    $section_name = $_GET['section'] ?? '';
    if (!$section_name) {
        echo json_encode(['status' => 'error', 'message' => 'Section name required']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT * FROM sections WHERE section_name = ?");
    $stmt->execute([$section_name]);
    $section = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'section' => $section ?: null
    ]);
    exit;
}

// ----- PROTECTED ACTIONS -----
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['status' => 'error', 'message' => 'Not logged in']);
    exit;
}

// ----- UPDATE SECTION -----
if ($action === 'update') {
    $section_name = $_POST['section_name'] ?? '';
    $content = $_POST['content'] ?? '';
    $images = $_POST['images'] ?? '[]';

    if (!$section_name) {
        echo json_encode(['status' => 'error', 'message' => 'Section name required']);
        exit;
    }

    // Check if section exists
    $stmt = $pdo->prepare("SELECT * FROM sections WHERE section_name = ?");
    $stmt->execute([$section_name]);
    $section = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($section) {
        // Update existing section
        $stmt = $pdo->prepare("UPDATE sections SET content = ?, images = ? WHERE section_name = ?");
        $stmt->execute([$content, $images, $section_name]);
    } else {
        // Insert new section
        $stmt = $pdo->prepare("INSERT INTO sections (section_name, content, images) VALUES (?, ?, ?)");
        $stmt->execute([$section_name, $content, $images]);
    }

    echo json_encode(['status' => 'success']);
    exit;
}

// ----- DELETE SECTION -----
if ($action === 'delete') {
    $section_name = $_POST['section_name'] ?? '';
    if (!$section_name) {
        echo json_encode(['status' => 'error', 'message' => 'Section name required']);
        exit;
    }

    $stmt = $pdo->prepare("DELETE FROM sections WHERE section_name = ?");
    $stmt->execute([$section_name]);

    echo json_encode(['status' => 'success']);
    exit;
}

// ----- INVALID ACTION -----
echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
