<?php

namespace App\Modules\Service\Controllers\Admin;

use App\Modules\Service\Models\ServiceLine;
use App\Modules\Service\Requests\StoreServiceLineRequest;
use App\Modules\Service\Requests\UpdateServiceLineRequest;
use App\Modules\Service\Resources\ServiceLineResource;
use Illuminate\Http\JsonResponse;

class ServiceLineController
{
    public function index(): JsonResponse
    {
        $lines = ServiceLine::query()
            ->withCount('services')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return ServiceLineResource::collection($lines)->response();
    }

    public function store(StoreServiceLineRequest $request): JsonResponse
    {
        $line = ServiceLine::query()->create($request->validated());

        return (new ServiceLineResource($line->loadCount('services')))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateServiceLineRequest $request, ServiceLine $serviceLine): JsonResponse
    {
        $serviceLine->update($request->validated());

        return (new ServiceLineResource($serviceLine->loadCount('services')))->response();
    }

    public function destroy(ServiceLine $serviceLine): JsonResponse
    {
        $serviceLine->delete();

        return response()->json(['message' => 'لاین حذف شد.']);
    }
}
