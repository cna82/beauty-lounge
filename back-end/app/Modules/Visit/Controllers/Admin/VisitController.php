<?php

namespace App\Modules\Visit\Controllers\Admin;

use App\Modules\Visit\Models\Visit;
use App\Modules\Visit\Requests\StoreVisitRequest;
use App\Modules\Visit\Requests\UpdateVisitRequest;
use App\Modules\Visit\Resources\VisitResource;
use App\Modules\Visit\Services\VisitService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VisitController
{
    public function __construct(private readonly VisitService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Visit::query()->with(['customer', 'expert', 'service', 'serviceLine']);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->whereHas('customer', function (Builder $builder) use ($search): void {
                $builder->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('file_number', 'like', "%{$search}%");
            });
        }

        if (($customerId = $request->integer('customer_id')) > 0) {
            $query->where('customer_id', $customerId);
        }
        if (($expertId = $request->integer('expert_id')) > 0) {
            $query->where('expert_id', $expertId);
        }
        if (($lineId = $request->integer('service_line_id')) > 0) {
            $query->where('service_line_id', $lineId);
        }
        if ($from = $request->query('from')) {
            $query->whereDate('performed_at', '>=', $from);
        }
        if ($to = $request->query('to')) {
            $query->whereDate('performed_at', '<=', $to);
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $this->applySort($query, $request);

        $visits = $query->paginate($perPage)->withQueryString();

        return VisitResource::collection($visits)->response();
    }

    public function store(StoreVisitRequest $request): JsonResponse
    {
        $visit = $this->service->create($request->validated());

        return (new VisitResource($visit->load(['customer', 'expert', 'service', 'serviceLine'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Visit $visit): JsonResponse
    {
        return (new VisitResource($visit->load(['customer', 'expert', 'service', 'serviceLine'])))->response();
    }

    public function update(UpdateVisitRequest $request, Visit $visit): JsonResponse
    {
        $visit = $this->service->update($visit, $request->validated());

        return (new VisitResource($visit->load(['customer', 'expert', 'service', 'serviceLine'])))->response();
    }

    public function destroy(Visit $visit): JsonResponse
    {
        $visit->delete();

        return response()->json(['message' => 'خدمت حذف شد.']);
    }

    /**
     * Whitelisted server-side sorting. Unknown columns fall back to the most
     * recent visit first.
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'performed_at');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'performed_at' => $query->orderBy('performed_at', $dir)->orderBy('id', $dir),
            'price' => $query->orderBy('price', $dir)->orderByDesc('performed_at'),
            'material_cost' => $query->orderBy('material_cost', $dir)->orderByDesc('performed_at'),
            'profit' => $query->orderByRaw("price - material_cost {$dir}")->orderByDesc('performed_at'),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $query->orderByDesc('performed_at'),
        };
    }
}
