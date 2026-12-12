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
            unset($data['phones']);

            if (empty($data['file_number'])) {
                $data['file_number'] = ((int) Customer::query()->max('file_number')) + 1;
            }

            /** @var Customer $customer */
            $customer = Customer::query()->create($data);
            $this->syncPhones($customer, $phones);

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
            unset($data['phones']);

            $customer->update($data);

            if (is_array($phones)) {
                $this->syncPhones($customer, $phones);
            }

            return $customer;
        });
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
