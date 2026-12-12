<?php

namespace App\Modules\Service\Controllers\Admin;

use App\Modules\Service\Models\Service;
use App\Modules\Service\Requests\StoreServiceRequest;
use App\Modules\Service\Requests\UpdateServiceRequest;
use App\Modules\Service\Resources\ServiceResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ServiceController
{
    public function index(Request $request): JsonResponse
    {
        $query = Service::query()->with('serviceLine');

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where('name', 'like', "%{$search}%");
        }

        $lineId = $request->integer('service_line_id');
        if ($lineId > 0) {
            $query->where('service_line_id', $lineId);
        }

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $services = $query
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($perPage)
            ->withQueryString();

        return ServiceResource::collection($services)->response();
    }

    public function store(StoreServiceRequest $request): JsonResponse
    {
        $service = Service::query()->create($request->validated());

        return (new ServiceResource($service->load('serviceLine')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Service $service): JsonResponse
    {
        return (new ServiceResource($service->load('serviceLine')))->response();
    }

    public function update(UpdateServiceRequest $request, Service $service): JsonResponse
    {
        $service->update($request->validated());

        return (new ServiceResource($service->load('serviceLine')))->response();
    }

    public function destroy(Service $service): JsonResponse
    {
        $service->delete();

        return response()->json(['message' => 'سرویس حذف شد.']);
    }
}
