<?php
require_once __DIR__ . '/storage.php';

$data = apiRequestData();

$email = is_string($data['email'] ?? null) ? strtolower(trim($data['email'])) : '';
$password = is_string($data['password'] ?? null) ? $data['password'] : '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    apiRespond(['error' => 'Email ou mot de passe invalide.'], 400);
}

$user = apiWithPrivateData(function (array &$privateData) use ($email, $password): ?array {
    foreach ($privateData['users'] as $candidate) {
        if (
            is_array($candidate)
            && is_string($candidate['email'] ?? null)
            && strcasecmp($candidate['email'], $email) === 0
            && is_string($candidate['password'] ?? null)
            && password_verify($password, $candidate['password'])
        ) {
            unset($candidate['password']);
            return $candidate;
        }
    }

    return null;
});

if ($user === null) {
    apiRespond(['error' => 'Email ou mot de passe incorrect.'], 401);
}

$_SESSION['user'] = $user;
apiRespond(['user' => $user]);