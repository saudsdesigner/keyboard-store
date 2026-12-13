<?php
// قراءة الطلب وإرسال الرد بصيغة JSON
declare(strict_types=1);

class ApiError extends Exception {}

function fail(int $status, string $message): never
{
    throw new ApiError($message, $status);
}

function send(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function body(): array
{
    // اشتراط JSON يمنع النماذج القادمة من مواقع أخرى (CSRF)
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) fail(415, 'صيغة الطلب غير مدعومة');
    $raw = file_get_contents('php://input', false, null, 0, 20001);
    if (strlen($raw) > 20000) fail(413, 'الطلب كبير جداً');
    $data = json_decode($raw, true);
    if (!is_array($data)) fail(400, 'بيانات غير صالحة');
    return $data;
}
