<?php
// Start session securely
session_set_cookie_params([
    'httponly' => true,
    'secure' => isset($_SERVER['HTTPS']),
    'samesite' => 'Lax'
]);
session_start();

require 'db.php';
header('Content-Type: application/json');

// Get the action
$action = $_GET['action'] ?? '';

if ($action === 'register') {
    // Sanitize and validate inputs
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!$username || !$email || !$password) {
        echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
        exit;
    }

    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    // Insert user into database with duplicate email check
    try {
        $stmt = $pdo->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
        $stmt->execute([$username, $email, $hashedPassword]);
        echo json_encode(['status' => 'success']);
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) { // Duplicate entry
            echo json_encode(['status' => 'error', 'message' => 'Email or username already exists']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Database error']);
        }
    }

} elseif ($action === 'login') {
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (!$email || !$password) {
        echo json_encode(['status' => 'error', 'message' => 'Email and password are required']);
        exit;
    }

    // Fetch user
    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        echo json_encode(['status' => 'success']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid email or password']);
    }

} elseif ($action === 'logout') {
    session_destroy();
    echo json_encode(['status' => 'success']);

} elseif ($action === 'check') {
    echo json_encode(['loggedIn' => isset($_SESSION['user_id'])]);

} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
}
?>
