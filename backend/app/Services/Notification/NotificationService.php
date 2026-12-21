<?php

namespace App\Services\Notification;

use App\Models\Notification;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class NotificationService
{
    public function getAll(int $userId, array $filters = [])
    {
        return Notification::query()
            ->where('user_id', $userId)
            ->when(
                array_key_exists('is_read', $filters) && $filters['is_read'] !== null,
                fn (Builder $query) => $query->where('is_read', $filters['is_read'])
            )
            ->when(
                isset($filters['type']),
                fn (Builder $query) => $query->where('type', $filters['type'])
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($filters['per_page'] ?? 15);
    }

    public function getUnreadCount(int $userId): int
    {
        return Notification::query()
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->count();
    }

    public function getById(int $userId, int $notificationId): Notification
    {
        return Notification::query()
            ->where('user_id', $userId)
            ->whereKey($notificationId)
            ->firstOrFail();
    }

    public function markAsRead(int $userId, int $notificationId): Notification
    {
        return DB::transaction(function () use ($userId, $notificationId) {
            $notification = Notification::query()
                ->where('user_id', $userId)
                ->whereKey($notificationId)
                ->lockForUpdate()
                ->firstOrFail();

            if (!$notification->is_read) {
                $notification->update([
                    'is_read' => true,
                ]);
            }

            return $notification->fresh();
        });
    }

    public function markAllAsRead(int $userId): int
    {
        return Notification::query()
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
            ]);
    }

    public function delete(int $userId, int $notificationId): void
    {
        $notification = Notification::query()
            ->where('user_id', $userId)
            ->whereKey($notificationId)
            ->firstOrFail();

        $notification->delete();
    }
}