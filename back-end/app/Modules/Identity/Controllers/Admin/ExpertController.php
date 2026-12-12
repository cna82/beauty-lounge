<?php

namespace App\Modules\Identity\Controllers\Admin;

use App\Models\User;
use App\Modules\Identity\Resources\ExpertResource;
use Illuminate\Http\JsonResponse;

class ExpertController
{
    public function index(): JsonResponse
    {
        $experts = User::query()
            ->role('expert')
            ->select('id', 'name', 'phone')
            ->orderBy('name')
            ->get();

        return ExpertResource::collection($experts)->response();
    }
}
