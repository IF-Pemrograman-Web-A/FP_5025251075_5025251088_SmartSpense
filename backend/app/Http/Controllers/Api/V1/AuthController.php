<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Services\Auth\AuthService;
use App\Support\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use App\Http\Requests\Api\V1\UpdateProfileRequest;
use App\Http\Requests\Api\V1\ChangePasswordRequest;
use App\Http\Requests\Api\V1\ForgotPasswordRequest;
use App\Http\Requests\Api\V1\ResetPasswordRequest;
use Illuminate\Support\Facades\Password;
use App\Http\Requests\Api\V1\DeleteAccountRequest;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function register(RegisterRequest $request)
    {
        $result = $this->authService->register($request->validated());

        return ApiResponse::success([
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
            'token_type' => 'Bearer',
        ], 'Registration successful', 201);
    }

    public function login(LoginRequest $request)
    {
        try {
            $result = $this->authService->login($request->validated());

            return ApiResponse::success([
                'user' => new UserResource($result['user']),
                'token' => $result['token'],
                'token_type' => 'Bearer',
            ], 'Login successful');
        } catch (ValidationException $exception) {
            return ApiResponse::error(
                'Invalid email or password',
                $exception->errors(),
                422
            );
        }
    }

    public function logout(Request $request)
    {
        $this->authService->logout($request->user());

        return ApiResponse::success(
            null,
            'Logout successful'
        );
    }

    public function user(Request $request)
    {
        return ApiResponse::success(
            new UserResource($request->user()),
            'User profile retrieved successfully'
        );
    }
    public function updateProfile(UpdateProfileRequest $request)
    {
        $user = $this->authService->updateProfile(
            $request->user(),
            $request->validated()
        );

        return ApiResponse::success(
            new UserResource($user),
            'Profile updated successfully'
        );
    }

    public function changePassword(ChangePasswordRequest $request)
    {
        $this->authService->changePassword(
            $request->user(),
            $request->validated()['password']
        );

        return ApiResponse::success(
            null,
            'Password changed successfully. Please login again.'
        );
    }

    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $status = $this->authService->sendPasswordResetLink(
            $request->validated()['email']
        );
    
        return ApiResponse::success(
            null,
            'If the email is registered, a password reset link will be sent.'
        );
    }

    public function resetPassword(ResetPasswordRequest $request)
    {
        $status = $this->authService->resetPassword(
            $request->validated()
        );

        if ($status === Password::PASSWORD_RESET) {
            return ApiResponse::success(
                null,
                'Password has been reset successfully. Please login again.'
            );
        }

        return ApiResponse::error(
            'Unable to reset password. The token may be invalid or expired.',
            null,
            422
        );
    }

    public function deleteAccount(DeleteAccountRequest $request)
    {
        $this->authService->deleteAccount($request->user());

        return ApiResponse::success(
         null,
            'Account deleted successfully.'
        );
    }
}