<?php

namespace App\Modules\Personnel\Resources;

use App\Modules\Personnel\Models\Personnel;
use App\Modules\Personnel\Services\SalaryCalculator;
use App\Modules\System\Resources\SecureFileResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Personnel
 */
class PersonnelResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $type = $this->type;
        $breakdown = app(SalaryCalculator::class)->breakdown([
            'base_salary' => $this->base_salary,
            'overtime_hours' => $this->overtime_hours,
            'overtime_rate' => $this->overtime_rate,
            'full_shifts' => $this->full_shifts,
            'commission' => $this->commission,
            'bonus' => $this->bonus,
            'deduction' => $this->deduction,
        ]);

        return [
            'id' => $this->id,
            'type' => $type->value,
            'type_label' => $type->label(),
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->fullName(),
            'national_id' => $this->national_id,
            'address' => $this->address,
            'birth_date' => $this->birth_date?->toDateString(),
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),

            'safte_file' => $this->whenLoaded('safteFile', fn () => SecureFileResource::optional($this->safteFile)),

            'happy_customers' => $this->happy_customers,
            'unhappy_customers' => $this->unhappy_customers,
            'customers_total' => $type->hasCustomerCounts() ? $this->customersTotal() : null,
            'referral_count' => $this->referral_count,

            'salary' => [
                'base_salary' => $this->base_salary,
                'overtime_hours' => $this->overtime_hours,
                'overtime_rate' => $this->overtime_rate,
                'full_shifts' => $this->full_shifts,
                'commission' => $this->commission,
                'bonus' => $this->bonus,
                'deduction' => $this->deduction,
                'overtime_pay' => $breakdown['overtime_pay'],
                'full_shift_pay' => $breakdown['full_shift_pay'],
                'total_salary' => $breakdown['total'],
            ],

            'guarantor' => $this->whenLoaded('guarantor', fn () => $this->guarantor
                ? (new GuarantorResource($this->guarantor))->resolve()
                : null),

            'phones' => $this->whenLoaded('phones', fn () => $this->phones->map(fn ($phone) => [
                'id' => $phone->id,
                'phone' => $phone->phone,
                'label' => $phone->label,
                'is_primary' => $phone->is_primary,
            ])->values()),

            'created_at' => $this->created_at,
        ];
    }
}
