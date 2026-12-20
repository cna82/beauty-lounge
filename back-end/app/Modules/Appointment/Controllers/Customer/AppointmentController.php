<?php

namespace App\Modules\Appointment\Controllers\Customer;

use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Requests\CancelAppointmentRequest;
use App\Modules\Appointment\Requests\CustomerAppointmentRequest;
use App\Modules\Appointment\Requests\CustomerRescheduleAppointmentRequest;
use App\Modules\Appointment\Resources\AppointmentResource;
use App\Modules\Appointment\Services\AppointmentService;
use App\Modules\Customer\Models\Customer;
use App\Modules\Customer\Services\CustomerService;
use App\Modules\Service\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AppointmentController
{
    private const RELATIONS = ['serviceLine', 'operator', 'services'];

    public function __construct(
        private readonly AppointmentService $appointments,
        private readonly CustomerService $customers,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $customer = $this->customers->linkUser($request->user());

        if ($customer === null) {
            return AppointmentResource::collection(
                Appointment::query()->whereRaw('1 = 0')->paginate(15),
            )->response();
        }

        $query = Appointment::query()
            ->with(self::RELATIONS)
            ->where('customer_id', $customer->id);

        if (($status = $request->query('status')) && is_string($status)) {
            $query->where('status', $status);
        }
        if ($from = $request->query('from')) {
            $query->whereDate('appointment_date', '>=', $from);
        }
        if ($to = $request->query('to')) {
            $query->whereDate('appointment_date', '<=', $to);
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);
        $appointments = $query
            ->orderByDesc('appointment_date')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return AppointmentResource::collection($appointments)->response();
    }

    public function store(CustomerAppointmentRequest $request): JsonResponse
    {
        $data = $request->validated();

        $services = Service::query()->whereIn('id', $data['service_ids'])->get();
        $lineId = (int) $services->first()->service_line_id;

        $user = $request->user();

        $appointment = DB::transaction(function () use ($data, $lineId, $user) {
            $customer = $this->customers->resolveForUser($user, [
                'first_name' => $data['first_name'] ?? null,
                'last_name' => $data['last_name'] ?? null,
                'service_line_id' => $lineId,
            ]);

            return $this->appointments->create([
                'customer_id' => $customer->id,
                'service_line_id' => $lineId,
                'operator_id' => null,
                'service_ids' => $data['service_ids'],
                'appointment_date' => $data['appointment_date'],
                'start_time' => $data['start_time'],
                'notes' => $data['notes'] ?? null,
                'deposit_amount' => 0,
                'apply_deposit' => false,
                'use_existing_deposit' => false,
            ], null, BookingSource::Customer);
        });

        return (new AppointmentResource($appointment))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Request $request, Appointment $appointment): JsonResponse
    {
        $this->assertOwned($request, $appointment);

        $appointment->load([...self::RELATIONS, 'histories.actor']);

        return (new AppointmentResource($appointment))->response();
    }

    public function cancel(CancelAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $this->assertOwned($request, $appointment);

        $appointment = $this->appointments->cancel(
            $appointment,
            $request->validated('reason'),
            $request->user()?->id,
            bypassPolicy: false,
        );

        return (new AppointmentResource($appointment))->response();
    }

    public function reschedule(CustomerRescheduleAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $this->assertOwned($request, $appointment);

        $appointment = $this->appointments->reschedule(
            $appointment,
            $request->validated(),
            $request->user()?->id,
            bypassPolicy: false,
        );

        return (new AppointmentResource($appointment))->response();
    }

    private function assertOwned(Request $request, Appointment $appointment): Customer
    {
        $customer = $this->customers->linkUser($request->user());

        if ($customer === null || (int) $appointment->customer_id !== (int) $customer->id) {
            throw ValidationException::withMessages([
                'appointment' => 'این نوبت متعلق به شما نیست.',
            ]);
        }

        return $customer;
    }
}
