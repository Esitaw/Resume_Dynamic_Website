<?php
session_start();
if(!isset($_SESSION['user_id'])){
    echo json_encode(['status'=>'error','message'=>'Not logged in']);
    exit;
}

$targetDir = "../images/";
$targetFile = $targetDir . basename($_FILES["file"]["name"]);
if(move_uploaded_file($_FILES["file"]["tmp_name"], $targetFile)){
    echo json_encode(['status'=>'success', 'path'=>'images/' . basename($_FILES["file"]["name"])]);
} else {
    echo json_encode(['status'=>'error']);
}
?>
