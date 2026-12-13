<?php
// على Vercel لا توجد ملفات دائمة بين الطلبات، فنحفظ الجلسات في القاعدة
declare(strict_types=1);

final class DbSessions implements SessionHandlerInterface, SessionUpdateTimestampHandlerInterface
{
    public function open(string $path, string $name): bool { return true; }
    public function close(): bool { return true; }

    public function read(string $id): string|false
    {
        return (string) query('SELECT data FROM sessions WHERE id = ? AND updated_at >= ?', [$id, time() - MONTH])->fetchColumn();
    }

    public function write(string $id, string $data): bool
    {
        if ($data === '') return $this->destroy($id); // الزائر بدون حساب ما نحفظ له شي
        query('REPLACE INTO sessions (id, data, updated_at) VALUES (?, ?, ?)', [$id, $data, time()]);
        return true;
    }

    public function destroy(string $id): bool
    {
        query('DELETE FROM sessions WHERE id = ?', [$id]);
        return true;
    }

    public function gc(int $maxLifetime): int|false
    {
        return query('DELETE FROM sessions WHERE updated_at < ?', [time() - $maxLifetime])->rowCount();
    }

    public function validateId(string $id): bool
    {
        return (bool) query('SELECT 1 FROM sessions WHERE id = ?', [$id])->fetchColumn();
    }

    public function updateTimestamp(string $id, string $data): bool
    {
        return $this->write($id, $data);
    }
}
