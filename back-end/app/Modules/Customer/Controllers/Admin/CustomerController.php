<?php

namespace App\Modules\Customer\Controllers\Admin;

use App\Modules\Customer\Models\Customer;
use App\Modules\Customer\Requests\StoreCustomerRequest;
use App\Modules\Customer\Requests\UpdateCustomerRequest;
use App\Modules\Customer\Resources\CustomerResource;
use App\Modules\Customer\Services\CustomerService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController
{
    public function __construct(private readonly CustomerService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Customer::query()->with(['serviceLines', 'phones']);

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function (Builder $builder) use ($search): void {
                $builder->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('national_id', 'like', "%{$search}%")
                    ->orWhere('referrer', 'like', "%{$search}%")
                    ->orWhere('file_number', 'like', "%{$search}%")
                    ->orWhereHas('phones', fn (Builder $phone) => $phone->where('phone', 'like', "%{$search}%"));
            });
        }

        if (($lineId = $request->integer('service_line_id')) > 0) {
            $query->whereHas('serviceLines', fn (Builder $line) => $line->whereKey($lineId));
        }
        if (($fileNumber = $request->integer('file_number')) > 0) {
            $query->where('file_number', $fileNumber);
        }
        if ($nationalId = $request->query('national_id')) {
            $query->where('national_id', 'like', "%{$nationalId}%");
        }
        if ($referrer = $request->query('referrer')) {
            $query->where('referrer', 'like', "%{$referrer}%");
        }
        if ($phone = $request->query('phone')) {
            $query->whereHas('phones', fn (Builder $builder) => $builder->where('phone', 'like', "%{$phone}%"));
        }
        if ($birthFrom = $request->query('birth_date_from')) {
            $query->whereDate('birth_date', '>=', $birthFrom);
        }
        if ($birthTo = $request->query('birth_date_to')) {
            $query->whereDate('birth_date', '<=', $birthTo);
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $this->applySort($query, $request);

        $customers = $query->paginate($perPage)->withQueryString();

        return CustomerResource::collection($customers)->response();
    }

    /**
     * Suggested (not reserved) next file number so the manager can accept it or
     * type their own. The number stays the manager's decision.
     */
    public function nextFileNumber(): JsonResponse
    {
        return response()->json(['file_number' => $this->service->nextFileNumber()]);
    }

    public function store(StoreCustomerRequest $request): JsonResponse
    {
        $customer = $this->service->create($request->validated(), $request->user()?->id);

        return (new CustomerResource($customer->load(['serviceLines', 'phones'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Customer $customer): JsonResponse
    {
        return (new CustomerResource($customer->load(['serviceLines', 'phones'])))->response();
    }

    public function update(UpdateCustomerRequest $request, Customer $customer): JsonResponse
    {
        $customer = $this->service->update($customer, $request->validated());

        return (new CustomerResource($customer->load(['serviceLines', 'phones'])))->response();
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $customer->delete();

        return response()->json(['message' => 'مشتری حذف شد.']);
    }

    /**
     * Whitelisted server-side sorting. Only known columns can be ordered by;
     * everything else falls back to newest-first.
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'id');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'name' => $query->orderBy('last_name', $dir)->orderBy('first_name', $dir),
            'file_number' => $query->orderBy('file_number', $dir),
            'national_id' => $query->orderBy('national_id', $dir),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $query->orderByDesc('id'),
        };
    }
}
