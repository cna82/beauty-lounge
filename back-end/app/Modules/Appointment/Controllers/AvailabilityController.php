<?php

namespace App\Modules\Appointment\Controllers;

use App\Modules\Appointment\Domain\AvailabilityResult;
use App\Modules\Appointment\Requests\AdminAvailabilityRequest;
use App\Modules\Appointment\Requests\PublicAvailabilityRequest;
use App\Modules\Appointment\Services\AvailabilityService;
use App\Modules\Service\Models\Service;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Http\JsonResponse;

class AvailabilityController
{
    public function __construct(
        private readonly AvailabilityService $availability,
        private readonly SettingsRepository $settings,
    ) {}

    public function admin(AdminAvailabilityRequest $request): JsonResponse
    {
        $data = $request->validated();
        [$durationMinutes, $totalAmount] = $this->resolveServiceTotals(
            $data['service_ids'] ?? null,
            $data['duration_minutes'] ?? null,
        );

        $result = $this->availability->getAvailableSlots(
            serviceLineId: (int) $data['service_line_id'],
            date: $data['appointment_date'],
            durationMinutes: $durationMinutes,
            allowPastSlots: true,
            cartIntervals: $data['cart_intervals'] ?? [],
            operatorId: isset($data['operator_id']) ? (int) $data['operator_id'] : null,
            excludeAppointmentId: isset($data['exclude_appointment_id']) ? (int) $data['exclude_appointment_id'] : null,
        );

        return $this->respond($data, $result, $durationMinutes, $totalAmount);
    }

    public function publicSlots(PublicAvailabilityRequest $request): JsonResponse
    {
        return $this->publicResponse($request->validated());
    }

    public function customerSlots(PublicAvailabilityRequest $request): JsonResponse
    {
        return $this->publicResponse($request->validated());
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function publicResponse(array $data): JsonResponse
    {
        [$durationMinutes, $totalAmount] = $this->resolveServiceTotals(
            $data['service_ids'] ?? null,
            null,
        );

        $result = $this->availability->getAvailableSlots(
            serviceLineId: (int) $data['service_line_id'],
            date: $data['appointment_date'],
            durationMinutes: $durationMinutes,
            allowPastSlots: false,
        );

        return $this->respond($data, $result, $durationMinutes, $totalAmount);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function respond(
        array $data,
        AvailabilityResult $result,
        ?int $durationMinutes,
        ?int $totalAmount,
    ): JsonResponse {
        $effectiveDuration = $durationMinutes ?? $this->settings->operational()->slotDurationMinutes;

        return response()->json([
            ...$result->toArray(),
            'reason_label' => $result->reason?->message(),
            'service_line_id' => (int) $data['service_line_id'],
            'appointment_date' => $data['appointment_date'],
            'duration_minutes' => $effectiveDuration,
            'total_amount' => $totalAmount,
        ]);
    }

    /**
     * @param  array<int, mixed>|null  $serviceIds
     * @return array{0: int|null, 1: int|null}
     */
    private function resolveServiceTotals(?array $serviceIds, ?int $fallbackDuration): array
    {
        if (! is_array($serviceIds) || $serviceIds === []) {
            return [$fallbackDuration, null];
        }

        $services = Service::query()->whereIn('id', $serviceIds)->get();
        if ($services->isEmpty()) {
            return [$fallbackDuration, null];
        }

        return [
            (int) $services->sum('duration_minutes'),
            (int) $services->sum('price'),
        ];
    }
}
