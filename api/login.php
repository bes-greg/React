<?php
require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);

$email = $data['email'] ?? "";
$password = $data['password'] ?? "";

$stmt = $pdo->prepare("SELECT * FROM users WHERE email = :email");
$stmt->execute([':email' => $email]);
$user = $stmt->fetch();

if (!empty($user) && password_verify($password, $user['password'])) {
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}    unset($user['password']);
    $_SESSION['user'] = $user;
    echo json_encode(['user' => $_SESSION['user']]);
} else {
    echo json_encode(['user' => null]);
}

?>