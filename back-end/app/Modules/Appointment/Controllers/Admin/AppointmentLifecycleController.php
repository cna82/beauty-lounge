<?php

namespace App\Modules\Appointment\Controllers\Admin;

use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Requests\AssignOperatorRequest;
use App\Modules\Appointment\Requests\CancelAppointmentRequest;
use App\Modules\Appointment\Requests\RescheduleAppointmentRequest;
use App\Modules\Appointment\Resources\AppointmentResource;
use App\Modules\Appointment\Services\AppointmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentLifecycleController
{
    private const RELATIONS = ['customer', 'serviceLine', 'operator', 'services'];

    public function __construct(private readonly AppointmentService $service) {}

    public function cancel(CancelAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->service->cancel(
            $appointment,
            $request->validated('reason'),
            $request->user()?->id,
            bypassPolicy: true,
        );

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }

    public function reschedule(RescheduleAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->service->reschedule(
            $appointment,
            $request->validated(),
            $request->user()?->id,
            bypassPolicy: true,
        );

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }

    public function complete(Request $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->service->complete($appointment, $request->user()?->id);

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }

    public function noShow(Request $request, Appointment $appointment): JsonResponse
    {
        $appointment = $this->service->markNoShow($appointment, $request->user()?->id);

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }

    public function assignOperator(AssignOperatorRequest $request, Appointment $appointment): JsonResponse
    {
        $operatorId = $request->validated('operator_id');
        $appointment = $this->service->assignOperator(
            $appointment,
            $operatorId !== null ? (int) $operatorId : null,
            $request->user()?->id,
        );

        return (new AppointmentResource($appointment->load(self::RELATIONS)))->response();
    }
}
