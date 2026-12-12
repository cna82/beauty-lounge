<?php

namespace App\Modules\Visit\Services;

use App\Modules\Service\Models\Service;
use App\Modules\Visit\Models\Visit;
use Illuminate\Support\Facades\DB;

class VisitService
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): Visit
    {
        return DB::transaction(function () use ($data): Visit {
            $data = $this->fillFromService($data);

            return Visit::query()->create($data);
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Visit $visit, array $data): Visit
    {
        return DB::transaction(function () use ($visit, $data): Visit {
            $data = $this->fillFromService($data, $visit);
            $visit->update($data);

            return $visit;
        });
    }

    /**
     * Derive the service line and default price from the chosen service.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function fillFromService(array $data, ?Visit $visit = null): array
    {
        $serviceId = $data['service_id'] ?? $visit?->service_id;
        if (! $serviceId) {
            return $data;
        }

        $service = Service::query()->find($serviceId);
        if (! $service) {
            return $data;
        }

        $data['service_line_id'] = $service->service_line_id;

        if (! isset($data['price'])) {
            $data['price'] = $service->price;
        }

        return $data;
    }
}
