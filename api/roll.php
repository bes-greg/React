<?php
require_once __DIR__ . '/storage.php';

$data = apiReadPublicData();

if (!isset($data['sujets']) || !is_array($data['sujets'])) {
    error_log('The public JSON data file has no valid sujets collection.');
    apiRespond(['error' => 'La liste des sujets est invalide.'], 500);
}

$sujets = $data['sujets'];
$sujet = $sujets[array_rand($sujets)];

apiRespond(['sujet' => $sujet]);