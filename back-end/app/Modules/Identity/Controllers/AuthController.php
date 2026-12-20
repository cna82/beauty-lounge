<?php

namespace App\Modules\Identity\Controllers;

use App\Modules\Customer\Services\CustomerService;
use App\Modules\Identity\Requests\RequestOtpRequest;
use App\Modules\Identity\Requests\VerifyOtpRequest;
use App\Modules\Identity\Resources\UserResource;
use App\Modules\Identity\Services\OtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController
{
    public function __construct(private readonly CustomerService $customers) {}

    public function requestOtp(RequestOtpRequest $request, OtpService $otp): JsonResponse
    {
        $otp->request($request->validated('phone'), $request->ip());

        return response()->json(['message' => 'کد تأیید ارسال شد.']);
    }

    public function verifyOtp(VerifyOtpRequest $request, OtpService $otp): JsonResponse
    {
        $user = $otp->verify($request->validated('phone'), $request->validated('code'));

        if (! $user) {
            return response()->json(['message' => 'کد نامعتبر یا منقضی شده است.'], 422);
        }

        $this->customers->linkUser($user);

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return (new UserResource($user->load('roles')))->response();
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->customers->linkUser($user);

        return (new UserResource($user->load('roles')))->response();
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'خروج انجام شد.']);
    }
}
