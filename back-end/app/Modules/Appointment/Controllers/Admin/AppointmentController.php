<?php

namespace App\Modules\Appointment\Controllers\Admin;

use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Requests\StoreAppointmentRequest;
use App\Modules\Appointment\Requests\UpdateAppointmentRequest;
use App\Modules\Appointment\Resources\AppointmentHistoryResource;
use App\Modules\Appointment\Resources\AppointmentResource;
use App\Modules\Appointment\Services\AppointmentService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController
{
    private const RELATIONS = ['customer', 'serviceLine', 'operator', 'services'];

    public function __construct(private readonly AppointmentService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Appointment::query()
            ->with(self::RELATIONS)
            ->where('hidden_from_admin_list', false);

        if (($customerId = $request->integer('customer_id')) > 0) {
            $query->where('customer_id', $customerId);
        }
        if (($lineId = $request->integer('service_line_id')) > 0) {
            $query->where('service_line_id', $lineId);
        }
        if (($operatorId = $request->integer('operator_id')) > 0) {
            $query->where('operator_id', $operatorId);
        }
        if (($status = $request->query('status')) && is_string($status) && in_array($status, AppointmentStatus::values(), true)) {
            $query->where('status', $status);
        }
        if (($source = $request->query('booking_source')) && is_string($source) && in_array($source, BookingSource::values(), true)) {
            $query->where('booking_source', $source);
        }
        if ($from = $request->query('from')) {
            $query->whereDate('appointment_date', '>=', $from);
        }
        if ($to = $request->query('to')) {
            $query->whereDate('appointment_date', '<=', $to);
        }
        if (($search = trim((string) $request->query('search', ''))) !== '') {
            $query->whereHas('customer', function (Builder $builder) use ($search): void {
                $builder->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('file_number', 'like', "%{$search}%");
            });
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $this->applySort($query, $request);

        $appointments = $query
            ->paginate($perPage)
            ->withQueryString();

        return AppointmentResource::collection($appointments)->response();
    }

    public function store(StoreAppointmentRequest $request): JsonResponse
    {
        $appointment = $this->service->create(
            $request->validated(),
            $request->user()?->id,
            BookingSource::Admin,
        );

        return (new AppointmentResource($appointment->load(self::RELATIONS)))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Appointment $appointment): JsonResponse
    {
        $appointment->load([...self::RELATIONS, 'histories.actor']);

        return (new AppointmentResource($appointment))->response();
    }

    public function history(Appointment $appointment): JsonResponse
    {
        return AppointmentHistoryResource::collection(
            $appointment->histories()->with('actor')->get(),
        )->response();
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->service->update(
            $appointment,
            $request->validated(),
            $request->user()?->id,
        );

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }

    public function destroy(Appointment $appointment): JsonResponse
    {
        $appointment->delete();

        return response()->json(['message' => 'نوبت حذف شد.']);
    }

    /**
     * Whitelisted server-side sorting. Unknown columns fall back to the
     * newest appointment date first.
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'appointment_date');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'appointment_date' => $query->orderBy('appointment_date', $dir)->orderBy('start_time', $dir)->orderBy('id', $dir),
            'start_time' => $query->orderBy('start_time', $dir)->orderBy('appointment_date', $dir),
            'status' => $query->orderBy('status', $dir)->orderByDesc('appointment_date'),
            'total_amount' => $query->orderBy('total_amount', $dir)->orderByDesc('appointment_date'),
            'created_at' => $query->orderBy('created_at', $dir)->orderByDesc('id'),
            default => $query->orderByDesc('appointment_date')->orderByDesc('id'),
        };
    }
}
