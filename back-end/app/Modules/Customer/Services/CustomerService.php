<?php

namespace App\Modules\Customer\Services;

use App\Modules\Customer\Models\Customer;
use Illuminate\Support\Facades\DB;

class CustomerService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Customer
    {
        return DB::transaction(function () use ($data): Customer {
            $phones = $data['phones'] ?? [];
            $lineIds = $data['service_line_ids'] ?? [];
            unset($data['phones'], $data['service_line_ids']);

            if (empty($data['file_number'])) {
                $data['file_number'] = $this->nextFileNumber();
            }

            /** @var Customer $customer */
            $customer = Customer::query()->create($data);
            $this->syncPhones($customer, $phones);
            $customer->serviceLines()->sync($lineIds);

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
