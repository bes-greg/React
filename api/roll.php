<?php
require_once 'db.php';




$stmt = $pdo->prepare("SELECT * FROM sujets");
$stmt->execute();
$sujets = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['sujets' => $sujets]);

?>