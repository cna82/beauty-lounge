<?php

namespace App\Modules\Service\Controllers\Admin;

use App\Modules\Service\Models\Service;
use App\Modules\Service\Requests\StoreServiceRequest;
use App\Modules\Service\Requests\UpdateServiceRequest;
use App\Modules\Service\Resources\ServiceResource;
use Illuminate\Database\Eloquent\Builder;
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

        $this->applySort($query, $request);

        $services = $query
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

    /**
     * Whitelisted server-side sorting. Unknown columns fall back to the
     * manual display order (sort_order, then id).
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'sort_order');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'name' => $query->orderBy('name', $dir),
            'price' => $query->orderBy('price', $dir),
            'duration_minutes' => $query->orderBy('duration_minutes', $dir),
            'is_active' => $query->orderBy('is_active', $dir)->orderBy('sort_order'),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $query->orderBy('sort_order')->orderBy('id'),
        };
    }
}
