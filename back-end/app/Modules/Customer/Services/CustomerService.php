<?php

namespace App\Modules\Customer\Services;

use App\Models\User;
use App\Modules\Appointment\Services\AppointmentService;
use App\Modules\Customer\Models\Customer;
use App\Modules\PublicSite\Support\Digits;
use Illuminate\Support\Facades\DB;

class CustomerService
{
    public function __construct(private readonly AppointmentService $appointments) {}

    /**
     * Find a customer whose registered phones include the given number.
     */
    public function findByPhone(string $phone): ?Customer
    {
        $candidates = array_values(array_unique(array_filter([
            trim($phone),
            Digits::normalizePhone($phone),
            Digits::toLatin($phone),
        ], static fn (?string $value): bool => $value !== null && $value !== '')));

        if ($candidates === []) {
            return null;
        }

        return Customer::query()
            ->whereHas('phones', fn ($query) => $query->whereIn('phone', $candidates))
            ->orderBy('id')
            ->first();
    }

    /**
     * Link an OTP-authenticated user to the matching customer record by phone.
     */
    public function linkUser(User $user): ?Customer
    {
        if ($user->customer_id !== null) {
            $linked = Customer::query()->find($user->customer_id);
            if ($linked !== null) {
                return $linked;
            }
        }

        if (blank($user->phone)) {
            return null;
        }

        $customer = $this->findByPhone($user->phone);
        if ($customer === null) {
            return null;
        }

        $user->customer_id = $customer->id;
        $user->save();
        $user->setRelation('customer', $customer);

        return $customer;
    }

    /**
     * Resolve the customer for an online user, creating a lightweight customer
     * record from the phone/name when this is their first online booking.
     *
     * @param  array<string, mixed>  $attributes
     */
    public function resolveForUser(User $user, array $attributes = []): Customer
    {
        return DB::transaction(function () use ($user, $attributes): Customer {
            $fresh = User::query()->lockForUpdate()->findOrFail($user->id);

            $linked = $this->linkUser($fresh);
            if ($linked !== null) {
                $this->attachServiceLine($linked, $attributes['service_line_id'] ?? null);

                return $linked;
            }

            $firstName = trim((string) ($attributes['first_name'] ?? ''));
            $lastName = trim((string) ($attributes['last_name'] ?? ''));

            if ($firstName === '' || $lastName === '') {
                $nameParts = preg_split('/\s+/u', trim((string) ($fresh->name ?? ''))) ?: [];
                $firstName = $firstName !== '' ? $firstName : ($nameParts[0] ?? 'مشتری');
                $lastName = $lastName !== '' ? $lastName : ($nameParts[1] ?? 'آنلاین');
            }

            $customer = Customer::query()->create([
                'file_number' => $this->nextFileNumber(),
                'first_name' => $firstName,
                'last_name' => $lastName,
                'notes' => 'ایجاد شده از طریق رزرو آنلاین',
            ]);

            if (! blank($fresh->phone)) {
                $customer->phones()->create([
                    'phone' => Digits::normalizePhone($fresh->phone) ?? $fresh->phone,
                    'is_primary' => true,
                ]);
            }

            $fresh->customer_id = $customer->id;
            $fresh->save();
            $fresh->setRelation('customer', $customer);

            $this->attachServiceLine($customer, $attributes['service_line_id'] ?? null);

            return $customer;
        });
    }

    /**
     * Resolve a customer for a guest online booking by phone, creating a
     * lightweight record (and primary phone) on first booking.
     */
    public function resolveForPhone(
        string $phone,
        ?string $name = null,
        ?int $serviceLineId = null,
    ): Customer {
        $normalizedPhone = Digits::normalizePhone($phone) ?? trim($phone);

        return DB::transaction(function () use ($normalizedPhone, $name, $serviceLineId): Customer {
            $existing = $this->findByPhone($normalizedPhone);
            if ($existing !== null) {
                $this->attachServiceLine($existing, $serviceLineId);

                return $existing;
            }

            $nameParts = preg_split('/\s+/u', trim((string) $name)) ?: [];
            $firstName = $nameParts[0] ?? 'مشتری';
            $lastName = count($nameParts) > 1
                ? implode(' ', array_slice($nameParts, 1))
                : 'آنلاین';

            $customer = Customer::query()->create([
                'file_number' => $this->nextFileNumber(),
                'first_name' => $firstName,
                'last_name' => $lastName,
                'notes' => 'ایجاد شده از طریق رزرو آنلاین',
            ]);

            if ($normalizedPhone !== '') {
                $customer->phones()->create([
                    'phone' => $normalizedPhone,
                    'is_primary' => true,
                ]);
            }

            $this->attachServiceLine($customer, $serviceLineId);

            return $customer;
        });
    }

    private function attachServiceLine(Customer $customer, mixed $serviceLineId): void
    {
        $lineId = is_numeric($serviceLineId) ? (int) $serviceLineId : 0;
        if ($lineId > 0) {
            $customer->serviceLines()->syncWithoutDetaching([$lineId]);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, ?int $createdById = null): Customer
    {
        return DB::transaction(function () use ($data, $createdById): Customer {
            $phones = $data['phones'] ?? [];
            $lineIds = $data['service_line_ids'] ?? [];
            $appointment = $data['appointment'] ?? null;
            unset($data['phones'], $data['service_line_ids'], $data['appointment']);

            if (empty($data['file_number'])) {
                $data['file_number'] = $this->nextFileNumber();
            }

            /** @var Customer $customer */
            $customer = Customer::query()->create($data);
            $this->syncPhones($customer, $phones);
            $customer->serviceLines()->sync($lineIds);

            if (is_array($appointment) && ! empty($appointment['service_ids'])) {
                $this->appointments->create([
                    ...$appointment,
                    'customer_id' => $customer->id,
                ], $createdById);
            }

            return $customer;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Customer $customer, array $data): Customer
    {
        return DB::transaction(function () use ($customer, $data): Customer {
            $phones = array_key_exists('phones', $data) ? $data['phones'] : null;
            $lineIds = array_key_exists('service_line_ids', $data) ? $data['service_line_ids'] : null;
            unset($data['phones'], $data['service_line_ids']);

            $customer->update($data);

            if (is_array($phones)) {
                $this->syncPhones($customer, $phones);
            }

            if (is_array($lineIds)) {
                $customer->serviceLines()->sync($lineIds);
            }

            return $customer;
        });
    }

    /** Highest file number + 1, offered to the manager as a suggestion. */
    public function nextFileNumber(): int
    {
        return ((int) Customer::query()->max('file_number')) + 1;
    }

    /**
     * @param  array<int, array<string, mixed>>  $phones
     */
    private function syncPhones(Customer $customer, array $phones): void
    {
        $customer->phones()->delete();

        foreach ($phones as $phone) {
            $customer->phones()->create([
                'phone' => $phone['phone'],
                'label' => $phone['label'] ?? null,
                'is_primary' => $phone['is_primary'] ?? false,
            ]);
        }
    }
}
