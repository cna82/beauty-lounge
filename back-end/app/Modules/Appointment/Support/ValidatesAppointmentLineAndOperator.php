<?php

namespace App\Modules\Appointment\Support;

use App\Modules\Appointment\Domain\ServiceLinePersonnelType;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\Service\Models\Service;
use App\Modules\Service\Models\ServiceLine;
use Illuminate\Contracts\Validation\Validator;

trait ValidatesAppointmentLineAndOperator
{
    /**
     * Validate that selected services share one service line and that the
     * optional operator's personnel type matches that line's mapped type.
     *
     * @param  array<string, mixed>  $data
     */
    protected function validateAppointmentLineAndOperator(
        Validator $validator,
        array $data,
        string $prefix = '',
    ): void {
        $serviceIds = $data['service_ids'] ?? null;
        $lineId = isset($data['service_line_id']) && $data['service_line_id'] !== ''
            ? (int) $data['service_line_id']
            : null;

        if (is_array($serviceIds) && $serviceIds !== []) {
            $validIds = array_values(array_filter(array_map('intval', $serviceIds)));
            $serviceLineIds = Service::query()
                ->whereIn('id', $validIds)
                ->pluck('service_line_id')
                ->unique()
                ->map(static fn ($id): int => (int) $id)
                ->values();

            if ($serviceLineIds->count() > 1) {
                $validator->errors()->add($prefix.'service_ids', 'همه خدمات انتخاب‌شده باید از یک لاین باشند.');

                return;
            }

            if ($serviceLineIds->count() === 1) {
                $serviceLineId = (int) $serviceLineIds->first();

                if ($lineId !== null && $lineId !== $serviceLineId) {
                    $validator->errors()->add($prefix.'service_ids', 'خدمات انتخاب‌شده باید از لاین انتخاب‌شده باشند.');

                    return;
                }

                $lineId ??= $serviceLineId;
            }
        }

        $operatorId = isset($data['operator_id']) && $data['operator_id'] !== ''
            ? (int) $data['operator_id']
            : null;

        if ($operatorId === null || $lineId === null) {
            return;
        }

        $line = ServiceLine::query()->find($lineId);
        if ($line === null) {
            return;
        }

        $mappedType = ServiceLinePersonnelType::forSlug($line->slug);
        $operator = Personnel::query()->find($operatorId);

        if ($operator === null || $mappedType === null || $operator->type !== $mappedType) {
            $validator->errors()->add($prefix.'operator_id', 'اوپراتور انتخاب‌شده برای این لاین معتبر نیست.');
        }
    }
}
