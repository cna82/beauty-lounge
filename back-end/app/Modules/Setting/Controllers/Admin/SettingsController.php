<?php

namespace App\Modules\Setting\Controllers\Admin;

use App\Modules\Setting\Repositories\SettingsRepository;
use App\Modules\Setting\Requests\UpdateSettingsRequest;
use Illuminate\Http\JsonResponse;

class SettingsController
{
    public function __construct(private readonly SettingsRepository $settings) {}

    public function show(): JsonResponse
    {
        return response()->json([
            'data' => $this->settings->operational()->toArray(),
        ]);
    }

    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        foreach ($request->validated() as $key => $value) {
            $this->settings->set($key, $value);
        }

        return response()->json([
            'data' => $this->settings->operational()->toArray(),
        ]);
    }

    public function reset(): JsonResponse
    {
        $this->settings->reset();

        return response()->json([
            'data' => $this->settings->operational()->toArray(),
        ]);
    }
}
