<?php

namespace App\Modules\Personnel\Services;

use App\Modules\Personnel\Enums\PersonnelType;
use App\Modules\Personnel\Models\Guarantor;
use App\Modules\Personnel\Models\Personnel;
use App\Modules\System\Models\SecureFile;
use App\Modules\System\Services\SecureFileService;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Business logic for personnel + their guarantor. Everything multi-step runs in
 * a transaction, and the salary total is always recomputed server-side.
 */
class PersonnelService
{
    /** @var array<int, string> */
    private const FILLABLE = [
        'type', 'first_name', 'last_name', 'national_id', 'address', 'birth_date',
        'start_date', 'end_date', 'safte_file_id', 'happy_customers', 'unhappy_customers',
        'referral_count', 'base_salary', 'overtime_hours', 'overtime_rate', 'full_shifts',
        'commission', 'bonus', 'deduction',
    ];

    public function __construct(
        private readonly SalaryCalculator $salary,
        private readonly SecureFileService $files,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Personnel
    {
        return DB::transaction(function () use ($data): Personnel {
            $phones = $data['phones'] ?? [];
            $guarantor = $data['guarantor'] ?? null;
            unset($data['phones'], $data['guarantor']);

            $personnel = Personnel::query()->create($this->attributes($data));
            $this->syncPhones($personnel, $phones);

            if ($personnel->type->requiresGuarantor() && is_array($guarantor)) {
                $this->syncGuarantor($personnel, $guarantor);
            }

            return $personnel;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Personnel $personnel, array $data): Personnel
    {
        return DB::transaction(function () use ($personnel, $data): Personnel {
            $phones = array_key_exists('phones', $data) ? $data['phones'] : null;
            $guarantor = $data['guarantor'] ?? null;
            unset($data['phones'], $data['guarantor']);

            $previousSafte = $personnel->safte_file_id;
            $previousGuarantorImage = $personnel->guarantor?->image_file_id;

            $personnel->update($this->attributes($data, $personnel));

            if (is_array($phones)) {
                $this->syncPhones($personnel, $phones);
            }

            if ($personnel->type->requiresGuarantor() && is_array($guarantor)) {
                $this->syncGuarantor($personnel, $guarantor);
            } elseif (! $personnel->type->requiresGuarantor() && $personnel->guarantor) {
                $personnel->guarantor->phones()->delete();
                $personnel->guarantor->delete();
                $personnel->unsetRelation('guarantor');
            }

            if ($previousSafte && $previousSafte !== $personnel->safte_file_id) {
                $this->deleteFileIfUnused($previousSafte);
            }

            $newGuarantorImage = $personnel->guarantor?->image_file_id;
            if ($previousGuarantorImage && $previousGuarantorImage !== $newGuarantorImage) {
                $this->deleteFileIfUnused($previousGuarantorImage);
            }

            return $personnel;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data, ?Personnel $existing = null): array
    {
        $payload = Arr::only($data, self::FILLABLE);

        $breakdown = $this->salary->breakdown($payload);
        $payload['total_salary'] = $breakdown['total'];

        $typeValue = $payload['type'] ?? null;
        if ($typeValue === null && $existing !== null) {
            $typeValue = $existing->type->value;
        }
        $type = is_string($typeValue) ? PersonnelType::tryFrom($typeValue) : null;

        if ($type && ! $type->hasCustomerCounts()) {
            $payload['happy_customers'] = null;
            $payload['unhappy_customers'] = null;
        }
        if ($type && ! $type->hasReferralCount()) {
            $payload['referral_count'] = null;
        }

        return $payload;
    }

    /**
     * @param  array<int, array<string, mixed>>  $phones
     */
    private function syncPhones(Personnel $personnel, array $phones): void
    {
        $personnel->phones()->delete();

        foreach ($phones as $phone) {
            $personnel->phones()->create([
                'phone' => $phone['phone'],
                'label' => $phone['label'] ?? null,
                'is_primary' => (bool) ($phone['is_primary'] ?? false),
            ]);
        }

        $personnel->load('phones');
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function syncGuarantor(Personnel $personnel, array $data): void
    {
        $phones = $data['phones'] ?? [];
        unset($data['phones']);

        $guarantor = $personnel->guarantor()->updateOrCreate(
            ['personnel_id' => $personnel->id],
            Arr::only($data, ['first_name', 'last_name', 'national_id', 'address', 'birth_date', 'image_file_id']),
        );

        $guarantor->phones()->delete();
        foreach ($phones as $phone) {
            $guarantor->phones()->create([
                'phone' => $phone['phone'],
                'label' => $phone['label'] ?? null,
                'is_primary' => (bool) ($phone['is_primary'] ?? false),
            ]);
        }

        $personnel->setRelation('guarantor', $guarantor->load('phones', 'imageFile'));
    }

    private function deleteFileIfUnused(int $fileId): void
    {
        $inUse = Personnel::withTrashed()->where('safte_file_id', $fileId)->exists()
            || Guarantor::query()->where('image_file_id', $fileId)->exists();

        if ($inUse) {
            return;
        }

        $file = SecureFile::query()->find($fileId);
        if ($file) {
            $this->files->delete($file);
        }
    }
}
