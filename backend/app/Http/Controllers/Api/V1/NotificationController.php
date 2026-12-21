<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\NotificationResource;
use App\Services\Notification\NotificationService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        protected NotificationService $notificationService
    ) {}

    /**
     * GET /notifications
     */
    public function index(Request $request)
    {
        if ($request->query->has('is_read')) {
            $value = filter_var(
                $request->query('is_read'),
                FILTER_VALIDATE_BOOLEAN,
                FILTER_NULL_ON_FAILURE
            );

            $request->merge(['is_read' => $value]);
        }

        $filters = $request->validate([
            'is_read' => ['sometimes', 'boolean'],
            'type' => ['sometimes', 'in:budget_warning,budget_exceeded,system'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $userId = (int) $request->user()->id;
        $notifications = $this->notificationService->getAll($userId, $filters);

        return ApiResponse::success([
            'items' => NotificationResource::collection(
                $notifications->getCollection()
            )->resolve(),
            'unread_count' => $this->notificationService->getUnreadCount($userId),
            'pagination' => [
                'current_page' => $notifications->currentPage(),
                'last_page' => $notifications->lastPage(),
                'per_page' => $notifications->perPage(),
                'total' => $notifications->total(),
            ],
        ], 'Notifications retrieved successfully');
    }

    /**
     * GET /notifications/{id}
     */
    public function show(Request $request, int $id)
    {
        $notification = $this->notificationService->getById(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            NotificationResource::make($notification)->resolve(),
            'Notification retrieved successfully'
        );
    }

    /**
     * PATCH /notifications/{id}/read
     */
    public function markAsRead(Request $request, int $id)
    {
        $notification = $this->notificationService->markAsRead(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            NotificationResource::make($notification)->resolve(),
            'Notification marked as read'
        );
    }

    /**
     * PATCH /notifications/read-all
     */
    public function markAllAsRead(Request $request)
    {
        $updatedCount = $this->notificationService->markAllAsRead(
            (int) $request->user()->id
        );

        return ApiResponse::success(
            ['updated_count' => $updatedCount],
            'All notifications marked as read'
        );
    }

    /**
     * DELETE /notifications/{id}
     */
    public function destroy(Request $request, int $id)
    {
        $this->notificationService->delete(
            (int) $request->user()->id,
            $id
        );

        return ApiResponse::success(
            null,
            'Notification deleted successfully'
        );
    }
}