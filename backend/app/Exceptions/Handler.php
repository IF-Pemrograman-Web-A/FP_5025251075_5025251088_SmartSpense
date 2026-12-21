<?php

namespace App\Exceptions;

use App\Support\ApiResponse;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Illuminate\Http\Request;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */

    public function register(): void
{
    $this->renderable(function (Throwable $e, Request $request) {
        if (!$request->is('api/*')) {
            return null;
        }

        if (
            $e instanceof ModelNotFoundException ||
            $e instanceof NotFoundHttpException
        ) {
            return ApiResponse::error('Resource not found', null, 404);
        }

        return null;
    });
}
}
