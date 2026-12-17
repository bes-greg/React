<?php

require_once __DIR__ . '/storage.php';

$data = apiRequestData();

$username = is_string($data['pseudo'] ?? null) ? trim($data['pseudo']) : '';
$password = is_string($data['password'] ?? null) ? $data['password'] : '';
$email = is_string($data['email'] ?? null) ? strtolower(trim($data['email'])) : '';

if ($username === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    apiRespond(['error' => 'Pseudo, email et mot de passe sont obligatoires.'], 400);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);

if ($passwordHash === false) {
    error_log('Unable to hash a new user password.');
    apiRespond(['error' => 'Impossible de créer le compte.'], 500);
}

$result = apiWithPrivateData(function (array &$privateData) use ($username, $email, $passwordHash): array {
    foreach ($privateData['users'] as $existingUser) {
        if (!is_array($existingUser)) {
            continue;
        }

        $sameEmail = is_string($existingUser['email'] ?? null)
            && strcasecmp($existingUser['email'], $email) === 0;
        $sameUsername = is_string($existingUser['name'] ?? null)
            && strcasecmp($existingUser['name'], $username) === 0;

        if ($sameEmail || $sameUsername) {
            return ['error' => 'Cet email ou ce pseudo est déjà utilisé.'];
        }
    }

    $nextId = 1;

    foreach ($privateData['users'] as $existingUser) {
        if (is_array($existingUser) && is_numeric($existingUser['id'] ?? null)) {
            $nextId = max($nextId, (int) $existingUser['id'] + 1);
        }
    }

    $user = [
        'id' => $nextId,
        'email' => $email,
        'name' => $username,
        'creation_date' => date('Y-m-d H:i:s'),
        'password' => $passwordHash,
    ];

    $privateData['users'][] = $user;
    unset($user['password']);

    return ['user' => $user];
}, true);

if (isset($result['error'])) {
    apiRespond(['error' => $result['error']], 409);
}

$_SESSION['user'] = $result['user'];
apiRespond(['user' => $result['user']], 201);

?>