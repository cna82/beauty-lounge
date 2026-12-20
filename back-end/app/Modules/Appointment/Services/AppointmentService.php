<?php

namespace App\Modules\Appointment\Services;

use App\Modules\Appointment\Domain\ServiceLinePersonnelType;
use App\Modules\Appointment\Domain\TimeOfDay;
use App\Modules\Appointment\Enums\AppointmentAction;
use App\Modules\Appointment\Enums\AppointmentStatus;
use App\Modules\Appointment\Enums\BookingSource;
use App\Modules\Appointment\Models\Appointment;
use App\Modules\Appointment\Models\AppointmentHistory;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use App\Modules\Setting\Repositories\SettingsRepository;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AppointmentService
{
    public function __construct(
        private readonly AvailabilityService $availability,
        private readonly SettingsRepository $settings,
    ) {}

    /**
     * Create an appointment with service snapshots, history, and conflict
     * protection. Admin-created appointments use the admin booking rules
     * (same-day past slots allowed, optional operator overlap check), while
     * customer bookings enforce clinic capacity and never set an operator.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(
        array $data,
        ?int $createdById = null,
        BookingSource $source = BookingSource::Admin,
    ): Appointment {
        $serviceIds = $this->normalizeServiceIds($data['service_ids'] ?? []);
        $requestedLineId = isset($data['service_line_id']) && $data['service_line_id'] !== ''
            ? (int) $data['service_line_id']
            : null;
        $date = $this->normalizeDate($data['appointment_date'] ?? null);
        $startTime = TimeOfDay::normalize($data['start_time'] ?? null);
        if ($startTime === null) {
            throw ValidationException::withMessages([
                'start_time' => 'ساعت شروع نوبت الزامی است.',
            ]);
        }

        $customerId = isset($data['customer_id']) ? (int) $data['customer_id'] : 0;
        if ($customerId <= 0) {
            throw ValidationException::withMessages([
                'customer_id' => 'انتخاب مشتری الزامی است.',
            ]);
        }

        $resolved = $this->resolveServices($serviceIds, $requestedLineId);
        $line = $resolved['line'];
        $totalAmount = $resolved['total'];
        $durationMinutes = $resolved['duration'];

        $operatorId = null;
        if ($source === BookingSource::Admin && ! empty($data['operator_id'])) {
            $operatorId = (int) $data['operator_id'];
            $this->assertOperatorMatchesLine($operatorId, $line);
        }

        $applyDeposit = (bool) ($data['apply_deposit'] ?? true);
        $depositAmount = max(0, (int) ($data['deposit_amount'] ?? 0));
        $depositDate = $this->normalizeOptionalDate($data['deposit_date'] ?? null);
        $useExistingDeposit = (bool) ($data['use_existing_deposit'] ?? false);

        try {
            return DB::transaction(function () use (
                $customerId,
                $line,
                $resolved,
                $date,
                $startTime,
                $durationMinutes,
                $totalAmount,
                $operatorId,
                $source,
                $createdById,
                $applyDeposit,
                $depositAmount,
                $depositDate,
                $useExistingDeposit,
                $data,
            ): Appointment {
                $this->acquireDateLock($date);

                $this->assertSlotAvailable(
                    lineId: $line->id,
                    date: $date,
                    startTime: $startTime,
                    durationMinutes: $durationMinutes,
                    operatorId: $source === BookingSource::Admin ? $operatorId : null,
                    excludeAppointmentId: null,
                    allowPastSlots: $source === BookingSource::Admin,
                );

                $endTime = TimeOfDay::addMinutes($startTime, $durationMinutes);

                $appointment = Appointment::query()->create([
                    'customer_id' => $customerId,
                    'service_line_id' => $line->id,
                    'operator_id' => $source === BookingSource::Admin ? $operatorId : null,
                    'appointment_date' => $date,
                    'start_time' => $startTime,
                    'end_time' => $endTime,
                    'status' => AppointmentStatus::Booked,
                    'booking_source' => $source,
                    'created_by_id' => $source === BookingSource::Admin ? $createdById : null,
                    'hidden_from_admin_list' => false,
                    'total_amount' => $totalAmount,
                    'deposit_amount' => $depositAmount,
                    'deposit_date' => $depositDate,
                    'apply_deposit' => $applyDeposit,
                    'notes' => $data['notes'] ?? null,
                ]);

                $this->syncServices($appointment, $resolved['snapshots']);

                if ($useExistingDeposit && $applyDeposit && $depositAmount > 0) {
                    $this->consumeExistingDeposits($appointment, $depositAmount);
                }

                $this->recordHistory(
                    appointment: $appointment,
                    action: AppointmentAction::Created,
                    actorId: $source === BookingSource::Admin ? $createdById : null,
                    newDate: $date,
                    newStartTime: $startTime,
                    newEndTime: $endTime,
                );

                return $appointment->load(['customer', 'serviceLine', 'operator', 'services']);
            });
        } catch (QueryException $exception) {
            if ($this->isUniqueSlotViolation($exception)) {
                throw new HttpException(409, 'این ساعت در دسترس نیست.');
            }

            throw $exception;
        }
    }

    /**
     * Admin edit for appointment details/services. Schedule-affecting changes
     * are re-validated and recorded in history.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(Appointment $appointment, array $data, ?int $actorId = null): Appointment
    {
        return $this->runAtomically(function () use ($appointment, $data, $actorId): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);
            $oldDate = $fresh->appointment_date->toDateString();
            $oldStart = TimeOfDay::normalize($fresh->start_time) ?? TimeOfDay::normalizeOrFail($fresh->start_time);
            $oldEnd = TimeOfDay::normalize($fresh->end_time) ?? TimeOfDay::normalizeOrFail($fresh->end_time);
            $oldOperatorId = $fresh->operator_id;
            $oldServiceIds = $fresh->services()->pluck('services.id')->map(static fn ($id): int => (int) $id)->all();

            $line = $fresh->serviceLine()->first();
            if ($line === null) {
                throw ValidationException::withMessages([
                    'service_line_id' => 'لاین خدمات این نوبت معتبر نیست.',
                ]);
            }

            $servicesChanged = array_key_exists('service_ids', $data);
            $resolved = null;
            $snapshots = null;
            $lineChanged = false;

            if ($servicesChanged) {
                $serviceIds = $this->normalizeServiceIds($data['service_ids']);
                $requestedLineId = array_key_exists('service_line_id', $data) && $data['service_line_id'] !== null && $data['service_line_id'] !== ''
                    ? (int) $data['service_line_id']
                    : $line->id;
                $resolved = $this->resolveServices($serviceIds, $requestedLineId);
                $lineChanged = $resolved['line']->id !== $line->id;
                $line = $resolved['line'];
                $snapshots = $resolved['snapshots'];
                $durationMinutes = $resolved['duration'];
                $totalAmount = $resolved['total'];
            } else {
                if (
                    array_key_exists('service_line_id', $data)
                    && $data['service_line_id'] !== null
                    && $data['service_line_id'] !== ''
                    && (int) $data['service_line_id'] !== $line->id
                ) {
                    throw ValidationException::withMessages([
                        'service_line_id' => 'برای تغییر لاین خدمات، خدمات جدید را انتخاب کنید.',
                    ]);
                }

                $durationMinutes = max(1, TimeOfDay::toMinutes($oldEnd) - TimeOfDay::toMinutes($oldStart));
                $totalAmount = (int) $fresh->total_amount;
            }

            $newDate = array_key_exists('appointment_date', $data)
                ? $this->normalizeDate($data['appointment_date'])
                : $oldDate;
            $newStart = array_key_exists('start_time', $data)
                ? TimeOfDay::normalize($data['start_time'])
                : $oldStart;
            if ($newStart === null) {
                throw ValidationException::withMessages([
                    'start_time' => 'ساعت شروع نوبت معتبر نیست.',
                ]);
            }

            $operatorProvided = array_key_exists('operator_id', $data);
            $newOperatorId = $operatorProvided
                ? (empty($data['operator_id']) ? null : (int) $data['operator_id'])
                : $fresh->operator_id;
            $operatorDiffers = $newOperatorId !== $oldOperatorId;

            if ($newOperatorId !== null && ($operatorProvided || $lineChanged)) {
                $this->assertOperatorMatchesLine($newOperatorId, $line);
            }

            $newEnd = TimeOfDay::addMinutes($newStart, $durationMinutes);
            $scheduleChanged = $newDate !== $oldDate || $newStart !== $oldStart || $newEnd !== $oldEnd;
            $hasChanges = $scheduleChanged || $operatorDiffers || $servicesChanged || $lineChanged;

            if ($hasChanges && $fresh->status !== AppointmentStatus::Booked) {
                throw new HttpException(409, 'فقط نوبت‌های رزرو شده قابل ویرایش زمان یا خدمات هستند.');
            }

            if ($fresh->status === AppointmentStatus::Booked) {
                if ($scheduleChanged) {
                    $this->acquireDateLock($newDate);
                    $this->assertSlotAvailable(
                        lineId: $line->id,
                        date: $newDate,
                        startTime: $newStart,
                        durationMinutes: $durationMinutes,
                        operatorId: $newOperatorId,
                        excludeAppointmentId: $fresh->id,
                        allowPastSlots: true,
                    );
                } elseif ($operatorDiffers && $newOperatorId !== null) {
                    $this->acquireDateLock($newDate);
                    if ($this->availability->operatorHasOverlap(
                        $newOperatorId,
                        $newDate,
                        $newStart,
                        $oldEnd,
                        $fresh->id,
                    )) {
                        throw new HttpException(409, 'این اوپراتور در این ساعت نوبت دیگری دارد.');
                    }
                }
            }

            $updates = [
                'service_line_id' => $line->id,
                'appointment_date' => $newDate,
                'start_time' => $newStart,
                'end_time' => $newEnd,
                'total_amount' => $totalAmount,
                'operator_id' => $newOperatorId,
            ];

            if (array_key_exists('customer_id', $data)) {
                $updates['customer_id'] = (int) $data['customer_id'];
            }
            if (array_key_exists('apply_deposit', $data)) {
                $updates['apply_deposit'] = (bool) $data['apply_deposit'];
            }
            if (array_key_exists('deposit_amount', $data)) {
                $updates['deposit_amount'] = max(0, (int) ($data['deposit_amount'] ?? 0));
            }
            if (array_key_exists('deposit_date', $data)) {
                $updates['deposit_date'] = $this->normalizeOptionalDate($data['deposit_date']);
            }
            if (array_key_exists('notes', $data)) {
                $updates['notes'] = $data['notes'];
            }

            $fresh->update($updates);

            if ($snapshots !== null) {
                $this->syncServices($fresh, $snapshots);
            }

            if ($hasChanges) {
                $metadata = [];
                if ($operatorDiffers) {
                    $metadata['old_operator_id'] = $oldOperatorId;
                    $metadata['new_operator_id'] = $newOperatorId;
                }
                if ($servicesChanged) {
                    $metadata['old_service_ids'] = $oldServiceIds;
                    $metadata['new_service_ids'] = $resolved['service_ids'];
                }

                $this->recordHistory(
                    appointment: $fresh,
                    action: AppointmentAction::Rescheduled,
                    actorId: $actorId,
                    oldDate: $oldDate,
                    oldStartTime: $oldStart,
                    oldEndTime: $oldEnd,
                    newDate: $newDate,
                    newStartTime: $newStart,
                    newEndTime: $newEnd,
                    reason: 'ویرایش نوبت',
                    metadata: $metadata !== [] ? $metadata : null,
                );
            }

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    /**
     * Cancel a booked appointment. Admin may bypass the advance-notice policy,
     * but nobody can cancel once the appointment start time has been reached.
     */
    public function cancel(
        Appointment $appointment,
        ?string $reason = null,
        ?int $actorId = null,
        bool $bypassPolicy = true,
    ): Appointment {
        return DB::transaction(function () use ($appointment, $reason, $actorId, $bypassPolicy): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);

            if ($fresh->status !== AppointmentStatus::Booked) {
                $message = match ($fresh->status) {
                    AppointmentStatus::Cancelled => 'این نوبت قبلاً لغو شده است.',
                    AppointmentStatus::Completed => 'نوبت تکمیل‌شده قابل لغو نیست.',
                    default => 'امکان لغو این نوبت وجود ندارد.',
                };

                throw new HttpException(409, $message);
            }

            $timezone = $this->settings->operational()->timezone;
            $startAt = $this->appointmentStart($fresh, $timezone);
            $now = now($timezone);

            if ($now->greaterThanOrEqualTo($startAt)) {
                throw new HttpException(
                    409,
                    'ساعت این نوبت گذشته است. لغو ممکن نیست؛ تکمیل نوبت یا ثبت غیبت را بزنید.',
                );
            }

            if (! $bypassPolicy) {
                $minMinutes = $this->settings->operational()->minCancelBeforeMinutes;
                $remaining = ($startAt->getTimestamp() - $now->getTimestamp()) / 60;
                if ($remaining < $minMinutes) {
                    throw new HttpException(
                        409,
                        "کمتر از {$minMinutes} دقیقه به نوبت مانده و دیگر نمی‌توانید آن را لغو کنید.",
                    );
                }
            }

            $oldDate = $fresh->appointment_date->toDateString();
            $oldStart = TimeOfDay::normalize($fresh->start_time);
            $oldEnd = TimeOfDay::normalize($fresh->end_time);

            $fresh->update([
                'status' => AppointmentStatus::Cancelled,
                'cancelled_by_id' => $actorId,
                'cancel_reason' => $reason,
                'cancelled_at' => now(),
            ]);

            $this->recordHistory(
                appointment: $fresh,
                action: AppointmentAction::Cancelled,
                actorId: $actorId,
                oldDate: $oldDate,
                oldStartTime: $oldStart,
                oldEndTime: $oldEnd,
                reason: $reason,
            );

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    /**
     * Reschedule a booked appointment, re-checking availability for the new
     * slot while excluding the appointment itself from conflicts.
     *
     * @param  array<string, mixed>  $data
     */
    public function reschedule(
        Appointment $appointment,
        array $data,
        ?int $actorId = null,
        bool $bypassPolicy = true,
    ): Appointment {
        return $this->runAtomically(function () use ($appointment, $data, $actorId, $bypassPolicy): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);

            if ($fresh->status !== AppointmentStatus::Booked) {
                throw new HttpException(409, 'این نوبت قابل تغییر وقت نیست.');
            }

            $timezone = $this->settings->operational()->timezone;
            $now = now($timezone);

            if (! $bypassPolicy) {
                $oldStartAt = $this->appointmentStart($fresh, $timezone);
                $minMinutes = $this->settings->operational()->minRescheduleBeforeMinutes;
                $remaining = ($oldStartAt->getTimestamp() - $now->getTimestamp()) / 60;
                if ($remaining < $minMinutes) {
                    throw new HttpException(
                        409,
                        "تغییر وقت کمتر از {$minMinutes} دقیقه قبل از وقت مقرر مجاز نیست.",
                    );
                }
            }

            $oldDate = $fresh->appointment_date->toDateString();
            $oldStart = TimeOfDay::normalize($fresh->start_time);
            $oldEnd = TimeOfDay::normalize($fresh->end_time);
            $oldOperatorId = $fresh->operator_id;

            $newDate = array_key_exists('appointment_date', $data)
                ? $this->normalizeDate($data['appointment_date'])
                : $oldDate;
            $newStart = array_key_exists('start_time', $data)
                ? TimeOfDay::normalize($data['start_time'])
                : $oldStart;
            if ($newStart === null) {
                throw ValidationException::withMessages([
                    'start_time' => 'ساعت شروع نوبت معتبر نیست.',
                ]);
            }

            $line = $fresh->serviceLine()->first();
            if ($line === null) {
                throw ValidationException::withMessages([
                    'service_line_id' => 'لاین خدمات این نوبت معتبر نیست.',
                ]);
            }

            $newOperatorId = $fresh->operator_id;
            if ($bypassPolicy && array_key_exists('operator_id', $data)) {
                $newOperatorId = empty($data['operator_id']) ? null : (int) $data['operator_id'];
                if ($newOperatorId !== null) {
                    $this->assertOperatorMatchesLine($newOperatorId, $line);
                }
            } elseif ($newOperatorId !== null) {
                $this->assertOperatorMatchesLine($newOperatorId, $line);
            }

            $durationMinutes = max(1, $fresh->durationMinutes());
            $newEnd = TimeOfDay::addMinutes($newStart, $durationMinutes);

            if ($newDate === $oldDate && $newStart === $oldStart && $newOperatorId === $oldOperatorId) {
                return $fresh->load(['customer', 'serviceLine', 'operator', 'services']);
            }

            $this->acquireDateLock($newDate);
            $this->assertSlotAvailable(
                lineId: $line->id,
                date: $newDate,
                startTime: $newStart,
                durationMinutes: $durationMinutes,
                operatorId: $newOperatorId,
                excludeAppointmentId: $fresh->id,
                allowPastSlots: $bypassPolicy,
            );

            $fresh->update([
                'appointment_date' => $newDate,
                'start_time' => $newStart,
                'end_time' => $newEnd,
                'operator_id' => $newOperatorId,
            ]);

            $metadata = null;
            if ($newOperatorId !== $oldOperatorId) {
                $metadata = [
                    'old_operator_id' => $oldOperatorId,
                    'new_operator_id' => $newOperatorId,
                ];
            }

            $this->recordHistory(
                appointment: $fresh,
                action: AppointmentAction::Rescheduled,
                actorId: $actorId,
                oldDate: $oldDate,
                oldStartTime: $oldStart,
                oldEndTime: $oldEnd,
                newDate: $newDate,
                newStartTime: $newStart,
                newEndTime: $newEnd,
                reason: $data['reason'] ?? null,
                metadata: $metadata,
            );

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    public function complete(Appointment $appointment, ?int $actorId = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $actorId): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);

            if ($fresh->status !== AppointmentStatus::Booked) {
                $message = $fresh->status === AppointmentStatus::Completed
                    ? 'این نوبت قبلاً تکمیل شده است.'
                    : 'این نوبت قابل تکمیل نیست.';

                throw new HttpException(409, $message);
            }

            $oldDate = $fresh->appointment_date->toDateString();
            $oldStart = TimeOfDay::normalize($fresh->start_time);
            $oldEnd = TimeOfDay::normalize($fresh->end_time);

            $fresh->update([
                'status' => AppointmentStatus::Completed,
                'completed_at' => now(),
            ]);

            $this->recordHistory(
                appointment: $fresh,
                action: AppointmentAction::Completed,
                actorId: $actorId,
                oldDate: $oldDate,
                oldStartTime: $oldStart,
                oldEndTime: $oldEnd,
            );

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    public function markNoShow(Appointment $appointment, ?int $actorId = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $actorId): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);

            if ($fresh->status !== AppointmentStatus::Booked) {
                throw new HttpException(409, 'این نوبت را نمی‌توان به عنوان غیبت ثبت کرد.');
            }

            $oldDate = $fresh->appointment_date->toDateString();
            $oldStart = TimeOfDay::normalize($fresh->start_time);
            $oldEnd = TimeOfDay::normalize($fresh->end_time);

            $fresh->update(['status' => AppointmentStatus::NoShow]);

            $this->recordHistory(
                appointment: $fresh,
                action: AppointmentAction::NoShow,
                actorId: $actorId,
                oldDate: $oldDate,
                oldStartTime: $oldStart,
                oldEndTime: $oldEnd,
            );

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    /**
     * Assign (or clear) the operator for an already-created appointment.
     */
    public function assignOperator(Appointment $appointment, ?int $operatorId, ?int $actorId = null): Appointment
    {
        return $this->runAtomically(function () use ($appointment, $operatorId, $actorId): Appointment {
            $fresh = Appointment::query()->lockForUpdate()->findOrFail($appointment->id);

            if ($fresh->status !== AppointmentStatus::Booked) {
                throw new HttpException(409, 'فقط نوبت رزرو شده قابل تخصیص اوپراتور است.');
            }

            $line = $fresh->serviceLine()->first();
            if ($line === null) {
                throw ValidationException::withMessages([
                    'service_line_id' => 'لاین خدمات این نوبت معتبر نیست.',
                ]);
            }

            if ($operatorId !== null) {
                $this->assertOperatorMatchesLine($operatorId, $line);
            }

            $date = $fresh->appointment_date->toDateString();

            if ($operatorId !== null) {
                $this->acquireDateLock($date);

                if ($this->availability->operatorHasOverlap(
                    $operatorId,
                    $date,
                    $fresh->start_time,
                    $fresh->end_time,
                    $fresh->id,
                )) {
                    throw new HttpException(409, 'این اوپراتور در این ساعت نوبت دیگری دارد.');
                }
            }

            $oldOperatorId = $fresh->operator_id;
            if ($oldOperatorId === $operatorId) {
                return $fresh->load(['customer', 'serviceLine', 'operator', 'services']);
            }

            $fresh->update(['operator_id' => $operatorId]);

            $this->recordHistory(
                appointment: $fresh,
                action: AppointmentAction::Rescheduled,
                actorId: $actorId,
                oldDate: $date,
                oldStartTime: TimeOfDay::normalize($fresh->start_time),
                oldEndTime: TimeOfDay::normalize($fresh->end_time),
                newDate: $date,
                newStartTime: TimeOfDay::normalize($fresh->start_time),
                newEndTime: TimeOfDay::normalize($fresh->end_time),
                reason: 'تخصیص اوپراتور',
                metadata: [
                    'old_operator_id' => $oldOperatorId,
                    'new_operator_id' => $operatorId,
                ],
            );

            return $fresh->fresh(['customer', 'serviceLine', 'operator', 'services']);
        });
    }

    /**
     * @return array<int, int>
     */
    private function normalizeServiceIds(mixed $serviceIds): array
    {
        $ids = array_values(array_unique(array_map('intval', (array) $serviceIds)));

        if ($ids === []) {
            throw ValidationException::withMessages([
                'service_ids' => 'حداقل یک خدمت انتخاب کنید.',
            ]);
        }

        return $ids;
    }

    /**
     * @param  array<int, int>  $serviceIds
     * @return array{
     *     line: ServiceLine,
     *     service_ids: array<int, int>,
     *     total: int,
     *     duration: int,
     *     snapshots: array<int, array{service_name: string, price: int, duration_minutes: int}>
     * }
     */
    private function resolveServices(array $serviceIds, ?int $requestedLineId): array
    {
        $services = Service::query()->whereIn('id', $serviceIds)->get()->keyBy('id');

        if ($services->count() !== count($serviceIds)) {
            throw ValidationException::withMessages([
                'service_ids.*' => 'خدمت انتخاب‌شده معتبر نیست.',
            ]);
        }

        /** @var Collection<int, Service> $ordered */
        $ordered = collect($serviceIds)->map(static fn (int $id): Service => $services->get($id));

        $lineIds = $ordered->pluck('service_line_id')->unique()->values();
        if ($lineIds->count() !== 1) {
            throw ValidationException::withMessages([
                'service_ids' => 'همه خدمات انتخاب‌شده باید از یک لاین باشند.',
            ]);
        }

        $lineId = (int) $lineIds->first();
        if ($requestedLineId !== null && $requestedLineId !== $lineId) {
            throw ValidationException::withMessages([
                'service_ids' => 'خدمات انتخاب‌شده باید از لاین انتخاب‌شده باشند.',
            ]);
        }

        $line = ServiceLine::query()->find($lineId);
        if ($line === null) {
            throw ValidationException::withMessages([
                'service_line_id' => 'لاین خدمات انتخاب‌شده معتبر نیست.',
            ]);
        }

        $snapshots = [];
        $total = 0;
        $duration = 0;

        foreach ($ordered as $service) {
            $price = (int) $service->price;
            $durationMinutes = (int) $service->duration_minutes;

            $snapshots[$service->id] = [
                'service_name' => $service->name,
                'price' => $price,
                'duration_minutes' => $durationMinutes,
            ];

            $total += $price;
            $duration += $durationMinutes;
        }

        if ($duration <= 0) {
            throw ValidationException::withMessages([
                'service_ids' => 'مدت زمان خدمات انتخاب‌شده معتبر نیست.',
            ]);
        }

        return [
            'line' => $line,
            'service_ids' => $serviceIds,
            'total' => $total,
            'duration' => $duration,
            'snapshots' => $snapshots,
        ];
    }

    private function assertOperatorMatchesLine(int $operatorId, ServiceLine $line): void
    {
        $operator = Personnel::query()->find($operatorId);
        $mappedType = ServiceLinePersonnelType::forSlug($line->slug);

        if ($operator === null || $mappedType === null || $operator->type !== $mappedType) {
            throw ValidationException::withMessages([
                'operator_id' => 'اوپراتور انتخاب‌شده برای این لاین معتبر نیست.',
            ]);
        }
    }

    private function assertSlotAvailable(
        int $lineId,
        string $date,
        string $startTime,
        int $durationMinutes,
        ?int $operatorId,
        ?int $excludeAppointmentId,
        bool $allowPastSlots,
    ): void {
        $result = $this->availability->getAvailableSlots(
            serviceLineId: $lineId,
            date: $date,
            durationMinutes: $durationMinutes,
            allowPastSlots: $allowPastSlots,
            operatorId: $operatorId,
            excludeAppointmentId: $excludeAppointmentId,
        );

        if (! $result->available) {
            throw new HttpException(409, $result->reason?->message() ?? 'این ساعت در دسترس نیست.');
        }

        if (! $result->hasSlot($startTime)) {
            throw new HttpException(409, 'این ساعت در دسترس نیست.');
        }
    }

    /**
     * @param  array<int, array{service_name: string, price: int, duration_minutes: int}>  $snapshots
     */
    private function syncServices(Appointment $appointment, array $snapshots): void
    {
        $appointment->services()->sync($snapshots);
    }

    /**
     * @param  array<string, mixed>|null  $metadata
     */
    private function recordHistory(
        Appointment $appointment,
        AppointmentAction $action,
        ?int $actorId = null,
        ?string $oldDate = null,
        ?string $oldStartTime = null,
        ?string $oldEndTime = null,
        ?string $newDate = null,
        ?string $newStartTime = null,
        ?string $newEndTime = null,
        ?string $reason = null,
        ?array $metadata = null,
    ): AppointmentHistory {
        return $appointment->histories()->create([
            'action' => $action,
            'actor_user_id' => $actorId,
            'old_date' => $oldDate,
            'old_start_time' => $oldStartTime,
            'old_end_time' => $oldEndTime,
            'new_date' => $newDate,
            'new_start_time' => $newStartTime,
            'new_end_time' => $newEndTime,
            'reason' => $reason,
            'metadata' => $metadata,
        ]);
    }

    private function appointmentStart(Appointment $appointment, string $timezone): Carbon
    {
        return Carbon::parse(
            $appointment->appointment_date->toDateString().' '.$appointment->start_time,
            $timezone,
        );
    }

    private function normalizeDate(mixed $date): string
    {
        $value = is_string($date) ? trim($date) : '';

        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            throw ValidationException::withMessages([
                'appointment_date' => 'تاریخ نوبت معتبر نیست.',
            ]);
        }

        return $value;
    }

    private function normalizeOptionalDate(mixed $date): ?string
    {
        if ($date === null || $date === '') {
            return null;
        }

        $value = is_string($date) ? trim($date) : '';

        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            throw ValidationException::withMessages([
                'deposit_date' => 'قالب تاریخ بیعانه نامعتبر است.',
            ]);
        }

        return $value;
    }

    /**
     * @template T
     *
     * @param  callable(): T  $callback
     * @return T
     */
    private function runAtomically(callable $callback): mixed
    {
        try {
            return DB::transaction($callback);
        } catch (QueryException $exception) {
            if ($this->isUniqueSlotViolation($exception)) {
                throw new HttpException(409, 'این ساعت در دسترس نیست.');
            }

            throw $exception;
        }
    }

    private function acquireDateLock(string $date): void
    {
        if (DB::connection()->getDriverName() === 'pgsql') {
            DB::select('SELECT pg_advisory_xact_lock(hashtext(?))', ['appointment-date:'.$date]);
        }
    }

    private function isUniqueSlotViolation(QueryException $exception): bool
    {
        $previous = $exception->getPrevious();
        $errorInfo = $exception->errorInfo ?? ($previous instanceof \PDOException ? $previous->errorInfo : null);
        $sqlState = (string) ($errorInfo[0] ?? $exception->getCode());
        $message = strtolower($exception->getMessage());

        if (! in_array($sqlState, ['23505', '23000', '19'], true)) {
            return false;
        }

        return str_contains($message, 'appointment_active_operator_slot_unique')
            || str_contains($message, 'appointments.operator_id');
    }

    /**
     * Mark previously stored (unapplied) deposits as consumed by this
     * appointment so they are no longer offered for future appointments.
     */
    private function consumeExistingDeposits(Appointment $appointment, int $amount): void
    {
        $remaining = $amount;

        $credits = Appointment::query()
            ->where('customer_id', $appointment->customer_id)
            ->where('id', '!=', $appointment->id)
            ->where('apply_deposit', false)
            ->whereNull('deposit_consumed_by_id')
            ->where('deposit_amount', '>', 0)
            ->orderBy('id')
            ->lockForUpdate()
            ->get();

        foreach ($credits as $credit) {
            if ($remaining <= 0) {
                break;
            }

            $creditAmount = (int) $credit->deposit_amount;
            if ($creditAmount > $remaining) {
                continue;
            }

            $credit->update(['deposit_consumed_by_id' => $appointment->id]);
            $remaining -= $creditAmount;
        }
    }
}
