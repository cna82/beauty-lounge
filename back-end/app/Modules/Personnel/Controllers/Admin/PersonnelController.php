<?php

namespace App\Modules\Personnel\Controllers\Admin;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Personnel\Requests\StorePersonnelRequest;
use App\Modules\Personnel\Requests\UpdatePersonnelRequest;
use App\Modules\Personnel\Resources\PersonnelResource;
use App\Modules\Personnel\Services\PersonnelService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PersonnelController
{
    public function __construct(private readonly PersonnelService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Personnel::query()->with([
            'phones',
            'safteFile',
            'guarantor.phones',
            'guarantor.imageFile',
        ]);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('national_id', 'like', "%{$search}%")
                    ->orWhereHas('phones', fn (Builder $phone) => $phone->where('phone', 'like', "%{$search}%"));
            });
        }

        $type = $request->query('type');
        if (is_string($type) && in_array($type, PersonnelType::values(), true)) {
            $query->where('type', $type);
        }

        $this->applySort($query, $request);

        $perPage = min(max($request->integer('per_page', 15), 1), 100);
        $personnel = $query->paginate($perPage)->withQueryString();

        return PersonnelResource::collection($personnel)->response();
    }

    public function store(StorePersonnelRequest $request): JsonResponse
    {
        $personnel = $this->service->create($request->validated());

        return (new PersonnelResource($this->load($personnel)))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Personnel $personnel): JsonResponse
    {
        return (new PersonnelResource($this->load($personnel)))->response();
    }

    public function update(UpdatePersonnelRequest $request, Personnel $personnel): JsonResponse
    {
        $personnel = $this->service->update($personnel, $request->validated());

        return (new PersonnelResource($this->load($personnel)))->response();
    }

    public function destroy(Personnel $personnel): JsonResponse
    {
        $personnel->delete();

        return response()->json(['message' => 'پرسنل حذف شد.']);
    }

    private function load(Personnel $personnel): Personnel
    {
        return $personnel->load(['phones', 'safteFile', 'guarantor.phones', 'guarantor.imageFile']);
    }

    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'type');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'name' => $query->orderBy('last_name', $dir)->orderBy('first_name', $dir),
            'start_date' => $query->orderBy('start_date', $dir)->orderByDesc('id'),
            'end_date' => $query->orderBy('end_date', $dir)->orderByDesc('id'),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $this->orderByType($query),
        };
    }

    /** Default order: secretary → operator → doctor → facial → slimming. */
    private function orderByType(Builder $query): void
    {
        $cases = collect(PersonnelType::cases())
            ->map(fn (PersonnelType $type): string => "when '{$type->value}' then {$type->rank()}")
            ->implode(' ');

        $query->orderByRaw("case type {$cases} else 99 end asc")->orderBy('id');
    }
}
