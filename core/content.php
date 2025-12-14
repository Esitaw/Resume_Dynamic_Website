<?php
session_start();
require 'db.php';
header('Content-Type: application/json');

if(!isset($_SESSION['user_id'])){
    echo json_encode(['status'=>'error', 'message'=>'Not logged in']);
    exit;
}

$action = $_GET['action'] ?? '';

if($action == 'get'){
    $section = $_GET['section'];
    $stmt = $pdo->prepare("SELECT * FROM sections WHERE section_name=?");
    $stmt->execute([$section]);
    $data = $stmt->fetch();
    echo json_encode($data);
}

if($action == 'update'){
    $section = $_POST['section'];
    $content = $_POST['content'];
    $images = $_POST['images'] ?? '[]';

    $stmt = $pdo->prepare("UPDATE sections SET content=?, images=? WHERE section_name=?");
    if($stmt->execute([$content, $images, $section])){
        echo json_encode(['status'=>'success']);
    } else {
        echo json_encode(['status'=>'error']);
    }
}
?>
