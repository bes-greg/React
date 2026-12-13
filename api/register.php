<?php

require_once 'db.php';

$data = json_decode(file_get_contents('php://input'), true);

$username = $data['pseudo'] ?? "";
$password = $data['password'] ?? "";
$email = $data['email'] ?? "";
$pwd_hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email OR name = :username');
$stmt->execute([':email' => $email, ':username' => $username]);
$userExists = $stmt->fetch();

if (!empty($userExists)) {
    http_response_code(400);
    echo json_encode(['error' => 'L\'utilisateur existe déjà.']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO users (email, name, password) VALUES (:email, :username, :password)");
$stmt->execute([':email' => $email, ':username' => $username, ':password' => $pwd_hash]);

$newUserId = $pdo->lastInsertId();

$stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id');
$stmt->execute([':id' => $newUserId]);
$infos = $stmt->fetch(PDO::FETCH_ASSOC);
unset($infos['password']);

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}$_SESSION['user'] = $infos;
echo json_encode(['user' => $_SESSION['user']]);



?>