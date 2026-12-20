<?php

namespace App\Modules\Appointment\Controllers;

use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Requests\PublicAppointmentRequest;
use App\Modules\Appointment\Resources\AppointmentResource;
use App\Modules\Appointment\Services\AppointmentService;
use App\Modules\Customer\Services\CustomerService;
use App\Modules\Service\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PublicAppointmentController
{
    public function __construct(
        private readonly AppointmentService $appointments,
        private readonly CustomerService $customers,
    ) {}

    public function store(PublicAppointmentRequest $request): JsonResponse
    {
        if (filled($request->input('website'))) {
            return response()->json(['message' => 'درخواست شما ثبت شد.'], 201);
        }

        $data = $request->validated();

        $services = Service::query()->whereIn('id', $data['service_ids'])->get();
        $lineId = (int) $services->first()->service_line_id;
        $parts = preg_split('/\s+/u', trim((string) ($data['name'] ?? ''))) ?: [];
        $firstName = $parts[0] ?? null;
        $lastName = count($parts) > 1 ? implode(' ', array_slice($parts, 1)) : null;

        $user = $request->user();

        $appointment = DB::transaction(function () use ($data, $lineId, $firstName, $lastName, $user) {
            $customer = $user !== null
                ? $this->customers->resolveForUser($user, [
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'service_line_id' => $lineId,
                ])
                : $this->customers->resolveForPhone(
                    (string) $data['phone'],
                    $data['name'] ?? null,
                    $lineId,
                );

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
}
