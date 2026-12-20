<?php

namespace App\Modules\Appointment\Support;

use App\Modules\Service\Models\Service;
use Illuminate\Contracts\Validation\Validator;

trait ValidatesServiceLineSelection
{
    /**
     * Ensure all selected services belong to one service line and match the
     * explicitly submitted service_line_id (when present).
     *
     * @param  array<string, mixed>  $data
     */
    protected function validateServiceLineSelection(
        Validator $validator,
        array $data,
        string $serviceLineKey = 'service_line_id',
        string $serviceIdsKey = 'service_ids',
    ): void {
        $serviceIds = $data[$serviceIdsKey] ?? null;
        $lineId = isset($data[$serviceLineKey]) && $data[$serviceLineKey] !== ''
            ? (int) $data[$serviceLineKey]
            : null;

        if (! is_array($serviceIds) || $serviceIds === []) {
            return;
        }

        $validIds = array_values(array_filter(array_map('intval', $serviceIds)));
        $serviceLineIds = Service::query()
            ->whereIn('id', $validIds)
            ->pluck('service_line_id')
            ->unique()
            ->map(static fn ($id): int => (int) $id)
            ->values();

        if ($serviceLineIds->count() > 1) {
            $validator->errors()->add($serviceIdsKey, 'همه خدمات انتخابی باید از یک خط خدمت باشند.');

            return;
        }

        if ($serviceLineIds->count() === 1 && $lineId !== null && $lineId !== (int) $serviceLineIds->first()) {
            $validator->errors()->add($serviceIdsKey, 'خدمات انتخابی با خط خدمت انتخاب‌شده هم‌خوانی ندارند.');
        }
    }
}
