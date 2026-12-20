<?php

namespace App\Modules\Appointment\Domain;

use App\Modules\Appointment\Enums\AvailabilityUnavailableReason;

final readonly class AvailabilityResult
{
    /**
     * @param  array<int, array{start_time: string, end_time: string}>  $slots
     */
    public function __construct(
        public bool $available,
        public ?AvailabilityUnavailableReason $reason = null,
        public array $slots = [],
    ) {}

    /**
     * @param  array<int, array{start_time: string, end_time: string}>  $slots
     */
    public static function available(array $slots): self
    {
        return new self(true, null, $slots);
    }

    public static function unavailable(AvailabilityUnavailableReason $reason): self
    {
        return new self(false, $reason, []);
    }

    public function hasSlot(string $startTime): bool
    {
        $normalized = TimeOfDay::normalize($startTime);

        foreach ($this->slots as $slot) {
            if ($slot['start_time'] === $normalized) {
                return true;
            }
        }

        return false;
    }

    public function slotAt(string $startTime): ?array
    {
        $normalized = TimeOfDay::normalize($startTime);

        foreach ($this->slots as $slot) {
            if ($slot['start_time'] === $normalized) {
                return $slot;
            }
        }

        return null;
    }

    /**
     * @return array{available: bool, reason: string|null, slots: array<int, array{start_time: string, end_time: string}>}
     */
    public function toArray(): array
    {
        return [
            'available' => $this->available,
            'reason' => $this->reason?->value,
            'slots' => $this->slots,
        ];
    }
}
