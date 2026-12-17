<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (session_status() === PHP_SESSION_NONE && !session_start()) {
    error_log('Unable to start the PHP session.');
    http_response_code(500);
    echo json_encode(['error' => 'Impossible de démarrer la session.']);
    exit;
}

function apiRespond(array $body, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function apiRequestData(): array
{
    $rawData = file_get_contents('php://input');

    if ($rawData === false) {
        apiRespond(['error' => 'Impossible de lire la requête.'], 400);
    }

    try {
        $data = json_decode($rawData, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        apiRespond(['error' => 'Le JSON envoyé est invalide.'], 400);
    }

    if (!is_array($data)) {
        apiRespond(['error' => 'Le corps de la requête doit être un objet JSON.'], 400);
    }

    return $data;
}

function apiReadPublicData(): array
{
    $path = __DIR__ . '/data.json';
    $contents = is_readable($path) ? file_get_contents($path) : false;

    if ($contents === false) {
        error_log('Unable to read the public JSON data file.');
        apiRespond(['error' => 'Impossible de lire les données.'], 500);
    }

    try {
        $data = json_decode($contents, true, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $exception) {
        error_log('The public JSON data file is invalid: ' . $exception->getMessage());
        apiRespond(['error' => 'Le fichier de données est invalide.'], 500);
    }

    if (!is_array($data)) {
        error_log('The public JSON data file must contain an object.');
        apiRespond(['error' => 'Le fichier de données est invalide.'], 500);
    }

    return $data;
}

function apiPrivateDataFailure(string $message): never
{
    error_log($message);
    apiRespond(['error' => 'Impossible d’accéder aux données des utilisateurs.'], 500);
}

function apiWithPrivateData(callable $callback, bool $persist = false): mixed
{
    $storageDirectory = dirname(__DIR__) . '/storage';

    if (!is_dir($storageDirectory) && !mkdir($storageDirectory, 0700, true) && !is_dir($storageDirectory)) {
        apiPrivateDataFailure('Unable to create the private JSON storage directory.');
    }

    $lockPath = $storageDirectory . '/app-data.lock';
    $lock = @fopen($lockPath, 'c');

    if ($lock === false) {
        apiPrivateDataFailure('Unable to open the private JSON storage lock.');
    }

    if (!flock($lock, LOCK_EX)) {
        fclose($lock);
        apiPrivateDataFailure('Unable to lock the private JSON storage.');
    }

    try {
        $dataPath = $storageDirectory . '/app-data.json';

        if (is_file($dataPath)) {
            $contents = file_get_contents($dataPath);

            if ($contents === false) {
                apiPrivateDataFailure('Unable to read the private JSON data file.');
            }

            try {
                $data = json_decode($contents, true, 512, JSON_THROW_ON_ERROR);
            } catch (JsonException $exception) {
                apiPrivateDataFailure('The private JSON data file is invalid: ' . $exception->getMessage());
            }

            if (!is_array($data)) {
                apiPrivateDataFailure('The private JSON data file must contain an object.');
            }
        } else {
            $data = ['users' => [], 'user_sujet' => []];
        }

        if (!isset($data['users']) || !is_array($data['users'])) {
            apiPrivateDataFailure('The private JSON data file has an invalid users collection.');
        }

        if (!isset($data['user_sujet']) || !is_array($data['user_sujet'])) {
            apiPrivateDataFailure('The private JSON data file has an invalid user_sujet collection.');
        }

        $result = $callback($data);

        if ($persist) {
            try {
                $encodedData = json_encode(
                    $data,
                    JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR
                ) . PHP_EOL;
            } catch (JsonException $exception) {
                apiPrivateDataFailure('Unable to encode the private JSON data: ' . $exception->getMessage());
            }

            $temporaryPath = tempnam($storageDirectory, '.app-data-');

            if ($temporaryPath === false) {
                apiPrivateDataFailure('Unable to create a temporary private JSON data file.');
            }

            try {
                $writtenBytes = file_put_contents($temporaryPath, $encodedData, LOCK_EX);

                if ($writtenBytes !== strlen($encodedData)) {
                    apiPrivateDataFailure('Unable to write the private JSON data file.');
                }

                if (!rename($temporaryPath, $dataPath)) {
                    apiPrivateDataFailure('Unable to replace the private JSON data file.');
                }
            } finally {
                if (is_file($temporaryPath)) {
                    unlink($temporaryPath);
                }
            }
        }

        return $result;
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}
