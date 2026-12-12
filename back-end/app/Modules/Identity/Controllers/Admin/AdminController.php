<?php

namespace App\Modules\Identity\Controllers\Admin;

use App\Models\User;
use App\Modules\Identity\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminController
{
    public function me(Request $request): JsonResponse
    {
        return (new UserResource($request->user()->load('roles')))->response();
    }

    public function dashboard(): JsonResponse
    {
        return response()->json([
            'users' => [
                'total' => User::query()->count(),
                'admins' => User::query()->role('admin')->count(),
                'experts' => User::query()->role('expert')->count(),
                'customers' => User::query()->role('customer')->count(),
            ],
        ]);
    }
}
