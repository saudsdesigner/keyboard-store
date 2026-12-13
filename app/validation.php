<?php
// التحقق من مدخلات المستخدم
declare(strict_types=1);

// الأرقام العربية والفارسية تُحفظ بالإنجليزية دائماً
function englishDigits(string $s): string
{
    $digits = str_split('0123456789');
    return strtr($s, array_combine(
        [...mb_str_split('٠١٢٣٤٥٦٧٨٩'), ...mb_str_split('۰۱۲۳۴۵۶۷۸۹')],
        [...$digits, ...$digits],
    ));
}

function text(mixed $value, string $label, int $min, int $max): string
{
    $s = is_string($value) ? englishDigits(trim($value)) : '';
    if (mb_strlen($s) < $min || mb_strlen($s) > $max) fail(400, "تأكد من حقل $label");
    return $s;
}

function email(mixed $value): string
{
    $s = mb_strtolower(text($value, 'البريد الإلكتروني', 5, 120));
    if (!filter_var($s, FILTER_VALIDATE_EMAIL)) fail(400, 'البريد الإلكتروني غير صحيح');
    return $s;
}

// يقبل 05xxxxxxxx أو +9665xxxxxxxx
function phone(mixed $value): string
{
    $s = str_replace([' ', '-'], '', englishDigits(is_string($value) ? $value : ''));
    if (!preg_match('/^(?:\+?966|0)(5\d{8})$/D', $s, $m)) fail(400, 'رقم الجوال غير صحيح، مثال: 0512345678');
    return '0' . $m[1];
}
