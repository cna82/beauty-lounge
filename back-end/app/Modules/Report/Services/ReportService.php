<?php

namespace App\Modules\Report\Services;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    public function range(?string $from, ?string $to): array
    {
        $end = $to ? CarbonImmutable::parse($to)->endOfDay() : CarbonImmutable::now()->endOfDay();
        $start = $from ? CarbonImmutable::parse($from)->startOfDay() : $end->subDays(29)->startOfDay();

        return [$start, $end];
    }

    /**
     * @return array<string, int>
     */
    public function summary(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $row = (array) DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('coalesce(sum(price), 0) as revenue, count(*) as visits, count(distinct customer_id) as customers')
            ->first();

        $revenue = (int) ($row['revenue'] ?? 0);
        $visits = (int) ($row['visits'] ?? 0);

        return [
            'revenue' => $revenue,
            'visits' => $visits,
            'customers' => (int) ($row['customers'] ?? 0),
            'new_customers' => DB::table('customers')->whereBetween('created_at', [$from, $to])->count(),
            'avg_per_visit' => $visits > 0 ? (int) round($revenue / $visits) : 0,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function trend(CarbonImmutable $from, CarbonImmutable $to, string $granularity): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->get(['performed_at', 'price']);

        $buckets = [];
        foreach ($rows as $row) {
            $data = (array) $row;
            $key = $this->bucketKey(CarbonImmutable::parse((string) $data['performed_at']), $granularity);
            $buckets[$key] ??= ['revenue' => 0, 'visits' => 0];
            $buckets[$key]['revenue'] += (int) $data['price'];
            $buckets[$key]['visits']++;
        }

        $points = [];
        $cursor = $this->bucketStart($from, $granularity);
        while ($cursor <= $to) {
            $key = $cursor->toDateString();
            $points[] = [
                'period' => $key,
                'revenue' => $buckets[$key]['revenue'] ?? 0,
                'visits' => $buckets[$key]['visits'] ?? 0,
            ];
            $cursor = $this->nextBucket($cursor, $granularity);
        }

        return $points;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function lines(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('service_line_id, coalesce(sum(price), 0) as revenue, count(*) as visits, count(distinct customer_id) as customers')
            ->groupBy('service_line_id')
            ->get();

        $names = DB::table('service_lines')->pluck('name', 'id');

        return collect($rows)->map(function ($row) use ($names): array {
            $data = (array) $row;

            return [
                'service_line_id' => $data['service_line_id'],
                'name' => $data['service_line_id'] ? ($names[$data['service_line_id']] ?? 'بدون لاین') : 'بدون لاین',
                'revenue' => (int) $data['revenue'],
                'visits' => (int) $data['visits'],
                'customers' => (int) $data['customers'],
            ];
        })->values()->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function services(CarbonImmutable $from, CarbonImmutable $to, ?int $lineId = null): array
    {
        $query = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('service_id, service_line_id, coalesce(sum(price), 0) as revenue, count(*) as visits')
            ->groupBy('service_id', 'service_line_id');

        if ($lineId) {
            $query->where('service_line_id', $lineId);
        }

        $rows = $query->get();
        $names = DB::table('services')->pluck('name', 'id');
        $lines = DB::table('service_lines')->pluck('name', 'id');

        return collect($rows)->map(function ($row) use ($names, $lines): array {
            $data = (array) $row;

            return [
                'service_id' => $data['service_id'],
                'name' => $data['service_id'] ? ($names[$data['service_id']] ?? 'بدون خدمت') : 'بدون خدمت',
                'service_line' => $data['service_line_id'] ? ($lines[$data['service_line_id']] ?? null) : null,
                'revenue' => (int) $data['revenue'],
                'visits' => (int) $data['visits'],
            ];
        })->sortByDesc('revenue')->values()->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function experts(CarbonImmutable $from, CarbonImmutable $to, ?int $lineId = null, ?int $serviceId = null): array
    {
        $query = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->whereNotNull('expert_id')
            ->selectRaw('expert_id, coalesce(sum(price), 0) as revenue, count(*) as visits, count(distinct customer_id) as customers')
            ->groupBy('expert_id');

        if ($lineId) {
            $query->where('service_line_id', $lineId);
        }
        if ($serviceId) {
            $query->where('service_id', $serviceId);
        }

        $rows = $query->get();

        // Customers whose first visit with this expert falls inside the range.
        $newQuery = DB::table('visits as v')
            ->whereBetween('v.performed_at', [$from, $to])
            ->whereNotNull('v.expert_id')
            ->whereNotExists(function ($sub) use ($from): void {
                $sub->from('visits as p')
                    ->whereColumn('p.customer_id', 'v.customer_id')
                    ->whereColumn('p.expert_id', 'v.expert_id')
                    ->where('p.performed_at', '<', $from);
            })
            ->selectRaw('v.expert_id, count(distinct v.customer_id) as new_customers')
            ->groupBy('v.expert_id');

        if ($lineId) {
            $newQuery->where('v.service_line_id', $lineId);
        }
        if ($serviceId) {
            $newQuery->where('v.service_id', $serviceId);
        }

        $newCustomers = $newQuery->get()->keyBy('expert_id');

        $names = DB::table('users')->pluck('name', 'id');

        return collect($rows)->map(function ($row) use ($names, $newCustomers): array {
            $data = (array) $row;

            return [
                'expert_id' => $data['expert_id'],
                'name' => $names[$data['expert_id']] ?? 'کارشناس',
                'revenue' => (int) $data['revenue'],
                'visits' => (int) $data['visits'],
                'customers' => (int) $data['customers'],
                'new_customers' => (int) ($newCustomers[$data['expert_id']]->new_customers ?? 0),
            ];
        })->sortByDesc('revenue')->values()->all();
    }

    /**
     * Paginated customer service report (one row per performed visit).
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function customerReport(CarbonImmutable $from, CarbonImmutable $to, array $filters, int $perPage = 15): array
    {
        $query = $this->customerReportQuery($from, $to, $filters);

        $summaryRow = (array) (clone $query)
            ->selectRaw('coalesce(sum(v.price), 0) as revenue, count(*) as visits, count(distinct v.customer_id) as customers')
            ->first();

        $paginator = $query
            ->orderByDesc('v.performed_at')
            ->select([
                'v.id',
                'v.customer_id',
                'c.first_name',
                'c.last_name',
                'c.file_number',
                'v.service_id',
                's.name as service_name',
                'v.service_line_id',
                'sl.name as service_line_name',
                'v.expert_id',
                'u.name as expert_name',
                'v.price',
                'v.performed_at',
            ])
            ->paginate($perPage);

        return [
            'data' => collect($paginator->items())
                ->map(fn ($row): array => $this->mapCustomerRow((array) $row))
                ->all(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'links' => [
                'first' => $paginator->url(1),
                'last' => $paginator->url($paginator->lastPage()),
                'prev' => $paginator->previousPageUrl(),
                'next' => $paginator->nextPageUrl(),
            ],
            'summary' => [
                'revenue' => (int) ($summaryRow['revenue'] ?? 0),
                'visits' => (int) ($summaryRow['visits'] ?? 0),
                'customers' => (int) ($summaryRow['customers'] ?? 0),
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    private function customerReportQuery(CarbonImmutable $from, CarbonImmutable $to, array $filters)
    {
        $query = DB::table('visits as v')
            ->leftJoin('customers as c', 'c.id', '=', 'v.customer_id')
            ->leftJoin('services as s', 's.id', '=', 'v.service_id')
            ->leftJoin('service_lines as sl', 'sl.id', '=', 'v.service_line_id')
            ->leftJoin('users as u', 'u.id', '=', 'v.expert_id')
            ->whereBetween('v.performed_at', [$from, $to]);

        if (! empty($filters['service_line_id'])) {
            $query->where('v.service_line_id', (int) $filters['service_line_id']);
        }
        if (! empty($filters['service_id'])) {
            $query->where('v.service_id', (int) $filters['service_id']);
        }
        if (! empty($filters['expert_id'])) {
            $query->where('v.expert_id', (int) $filters['expert_id']);
        }
        if (isset($filters['min_price']) && $filters['min_price'] !== '') {
            $query->where('v.price', '>=', (int) $filters['min_price']);
        }
        if (isset($filters['max_price']) && $filters['max_price'] !== '') {
            $query->where('v.price', '<=', (int) $filters['max_price']);
        }
        if (! empty($filters['search'])) {
            $search = (string) $filters['search'];
            $query->where(function ($builder) use ($search): void {
                $builder->where('c.first_name', 'like', "%{$search}%")
                    ->orWhere('c.last_name', 'like', "%{$search}%")
                    ->orWhere('c.file_number', 'like', "%{$search}%");
            });
        }

        return $query;
    }

    /**
     * @param  array<string, mixed>  $row
     * @return array<string, mixed>
     */
    private function mapCustomerRow(array $row): array
    {
        return [
            'id' => $row['id'],
            'customer' => [
                'id' => $row['customer_id'],
                'full_name' => trim(($row['first_name'] ?? '').' '.($row['last_name'] ?? '')),
                'file_number' => $row['file_number'],
            ],
            'service' => $row['service_id'] ? ['id' => $row['service_id'], 'name' => $row['service_name']] : null,
            'service_line' => $row['service_line_id'] ? ['id' => $row['service_line_id'], 'name' => $row['service_line_name']] : null,
            'expert' => $row['expert_id'] ? ['id' => $row['expert_id'], 'name' => $row['expert_name']] : null,
            'price' => (int) $row['price'],
            'performed_at' => CarbonImmutable::parse((string) $row['performed_at'])->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function dashboard(): array
    {
        $now = CarbonImmutable::now();
        $todayStart = $now->startOfDay();
        $todayEnd = $now->endOfDay();
        $monthStart = $now->startOfMonth();
        // Start of the week (Saturday) 7 weeks ago → 8 weekly buckets.
        $weeksStart = $now->subWeeks(7)->startOfDay();
        $weeksStart = $weeksStart->subDays(($weeksStart->dayOfWeek + 1) % 7);

        $recent = DB::table('visits')
            ->leftJoin('customers', 'customers.id', '=', 'visits.customer_id')
            ->leftJoin('services', 'services.id', '=', 'visits.service_id')
            ->orderByDesc('visits.performed_at')
            ->limit(6)
            ->get([
                'visits.id',
                'visits.price',
                'visits.performed_at',
                'customers.first_name',
                'customers.last_name',
                'customers.file_number',
                'services.name as service_name',
            ])
            ->map(fn ($row) => (array) $row)
            ->all();

        return [
            'today' => $this->summary($todayStart, $todayEnd),
            'month' => $this->summary($monthStart, $now),
            'customers_total' => DB::table('customers')->count(),
            'trend_weeks' => $this->trend($weeksStart, $now, 'weekly'),
            'recent_visits' => $recent,
        ];
    }

    private function bucketKey(CarbonImmutable $date, string $granularity): string
    {
        return $this->bucketStart($date, $granularity)->toDateString();
    }

    private function bucketStart(CarbonImmutable $date, string $granularity): CarbonImmutable
    {
        return match ($granularity) {
            'monthly' => $date->startOfMonth(),
            // Persian week starts on Saturday. Carbon dayOfWeek: Sunday=0 .. Saturday=6.
            'weekly' => $date->subDays(($date->dayOfWeek + 1) % 7),
            default => $date->startOfDay(),
        };
    }

    private function nextBucket(CarbonImmutable $date, string $granularity): CarbonImmutable
    {
        return match ($granularity) {
            'monthly' => $date->addMonth(),
            'weekly' => $date->addWeek(),
            default => $date->addDay(),
        };
    }
}
