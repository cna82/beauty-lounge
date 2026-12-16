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
     * Financial summary. `material_cost` is what the clinic spent on
     * materials/consumables, `profit` is revenue minus that cost.
     *
     * @return array<string, int>
     */
    public function summary(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $row = (array) DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('coalesce(sum(price), 0) as revenue, coalesce(sum(material_cost), 0) as material_cost, count(*) as visits, count(distinct customer_id) as customers')
            ->first();

        $revenue = (int) ($row['revenue'] ?? 0);
        $materialCost = (int) ($row['material_cost'] ?? 0);
        $visits = (int) ($row['visits'] ?? 0);

        return [
            'revenue' => $revenue,
            'material_cost' => $materialCost,
            'profit' => $revenue - $materialCost,
            'visits' => $visits,
            'customers' => (int) ($row['customers'] ?? 0),
            'new_customers' => DB::table('customers')->whereBetween('created_at', [$from, $to])->count(),
            'avg_per_visit' => $visits > 0 ? (int) round($revenue / $visits) : 0,
            'avg_material_cost' => $visits > 0 ? (int) round($materialCost / $visits) : 0,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function trend(CarbonImmutable $from, CarbonImmutable $to, string $granularity): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->get(['performed_at', 'price', 'material_cost']);

        $buckets = [];
        foreach ($rows as $row) {
            $data = (array) $row;
            $key = $this->bucketKey(CarbonImmutable::parse((string) $data['performed_at']), $granularity);
            $buckets[$key] ??= ['revenue' => 0, 'material_cost' => 0, 'visits' => 0];
            $buckets[$key]['revenue'] += (int) $data['price'];
            $buckets[$key]['material_cost'] += (int) $data['material_cost'];
            $buckets[$key]['visits']++;
        }

        $points = [];
        $cursor = $this->bucketStart($from, $granularity);
        while ($cursor <= $to) {
            $key = $cursor->toDateString();
            $revenue = $buckets[$key]['revenue'] ?? 0;
            $materialCost = $buckets[$key]['material_cost'] ?? 0;
            $points[] = [
                'period' => $key,
                'revenue' => $revenue,
                'material_cost' => $materialCost,
                'profit' => $revenue - $materialCost,
                'visits' => $buckets[$key]['visits'] ?? 0,
            ];
            $cursor = $this->nextBucket($cursor, $granularity);
        }

        return $points;
    }

    /**
     * Per-line money and activity for a range.
     *
     * @return array<int, array<string, mixed>>
     */
    public function lines(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('service_line_id, coalesce(sum(price), 0) as revenue, coalesce(sum(material_cost), 0) as material_cost, count(*) as visits, count(distinct customer_id) as customers')
            ->groupBy('service_line_id')
            ->get();

        $names = DB::table('service_lines')->pluck('name', 'id');
        $activeNames = DB::table('service_lines')->where('is_active', true)->pluck('name', 'id');
        $linked = $this->linkedCustomerCounts();

        $rows = collect($rows)->map(function ($row) use ($names, $linked): array {
            $data = (array) $row;
            $revenue = (int) $data['revenue'];
            $materialCost = (int) $data['material_cost'];

            return [
                'service_line_id' => $data['service_line_id'],
                'name' => $data['service_line_id'] ? ($names[$data['service_line_id']] ?? 'بدون لاین') : 'بدون لاین',
                'revenue' => $revenue,
                'material_cost' => $materialCost,
                'profit' => $revenue - $materialCost,
                'visits' => (int) $data['visits'],
                'customers' => (int) $data['customers'],
                'linked_customers' => (int) ($linked[$data['service_line_id']] ?? 0),
            ];
        });

        // Lines with no visits in the range still have customers attached, so
        // report them too instead of hiding them. Retired (inactive) lines only
        // show up when they actually have visits in the range.
        $missing = collect($activeNames)
            ->reject(fn ($name, $id) => $rows->contains('service_line_id', $id))
            ->map(fn ($name, $id): array => [
                'service_line_id' => $id,
                'name' => $name,
                'revenue' => 0,
                'material_cost' => 0,
                'profit' => 0,
                'visits' => 0,
                'customers' => 0,
                'linked_customers' => (int) ($linked[$id] ?? 0),
            ]);

        return $rows->concat($missing)->sortByDesc('revenue')->values()->all();
    }

    /**
     * Customers attached to each service line (the clinic's "patients per
     * line"), independent of any date range.
     *
     * @return array<int, int>
     */
    private function linkedCustomerCounts(): array
    {
        return DB::table('customer_service_line')
            ->selectRaw('service_line_id, count(distinct customer_id) as customers')
            ->groupBy('service_line_id')
            ->pluck('customers', 'service_line_id')
            ->map(fn ($value): int => (int) $value)
            ->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function services(CarbonImmutable $from, CarbonImmutable $to, ?int $lineId = null): array
    {
        $query = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('service_id, service_line_id, coalesce(sum(price), 0) as revenue, coalesce(sum(material_cost), 0) as material_cost, count(*) as visits')
            ->groupBy('service_id', 'service_line_id');

        if ($lineId) {
            $query->where('service_line_id', $lineId);
        }

        $rows = $query->get();
        $names = DB::table('services')->pluck('name', 'id');
        $lines = DB::table('service_lines')->pluck('name', 'id');

        return collect($rows)->map(function ($row) use ($names, $lines): array {
            $data = (array) $row;
            $revenue = (int) $data['revenue'];
            $materialCost = (int) $data['material_cost'];

            return [
                'service_id' => $data['service_id'],
                'name' => $data['service_id'] ? ($names[$data['service_id']] ?? 'بدون خدمت') : 'بدون خدمت',
                'service_line' => $data['service_line_id'] ? ($lines[$data['service_line_id']] ?? null) : null,
                'revenue' => $revenue,
                'material_cost' => $materialCost,
                'profit' => $revenue - $materialCost,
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
            ->selectRaw('expert_id, coalesce(sum(price), 0) as revenue, coalesce(sum(material_cost), 0) as material_cost, count(*) as visits, count(distinct customer_id) as customers')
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
            $revenue = (int) $data['revenue'];
            $materialCost = (int) $data['material_cost'];

            return [
                'expert_id' => $data['expert_id'],
                'name' => $names[$data['expert_id']] ?? 'کارشناس',
                'revenue' => $revenue,
                'material_cost' => $materialCost,
                'profit' => $revenue - $materialCost,
                'visits' => (int) $data['visits'],
                'customers' => (int) $data['customers'],
                'new_customers' => (int) ($newCustomers[$data['expert_id']]->new_customers ?? 0),
            ];
        })->sortByDesc('revenue')->values()->all();
    }

    /**
     * Detailed ledger: one row per performed visit, including the material cost
     * the manager entered for it.
     *
     * @param  array<string, mixed>  $filters
     * @return array<string, mixed>
     */
    public function visitLedger(CarbonImmutable $from, CarbonImmutable $to, array $filters, int $perPage = 15): array
    {
        $query = $this->visitLedgerQuery($from, $to, $filters);

        $summaryRow = (array) (clone $query)
            ->selectRaw('coalesce(sum(v.price), 0) as revenue, coalesce(sum(v.material_cost), 0) as material_cost, count(*) as visits, count(distinct v.customer_id) as customers')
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
                'v.material_cost',
                'v.performed_at',
            ])
            ->paginate($perPage);

        $revenue = (int) ($summaryRow['revenue'] ?? 0);
        $materialCost = (int) ($summaryRow['material_cost'] ?? 0);

        return [
            'data' => collect($paginator->items())
                ->map(fn ($row): array => $this->mapLedgerRow((array) $row))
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
                'revenue' => $revenue,
                'material_cost' => $materialCost,
                'profit' => $revenue - $materialCost,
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
    private function visitLedgerQuery(CarbonImmutable $from, CarbonImmutable $to, array $filters)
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
        if (! empty($filters['customer_id'])) {
            $query->where('v.customer_id', (int) $filters['customer_id']);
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
    private function mapLedgerRow(array $row): array
    {
        $price = (int) $row['price'];
        $materialCost = (int) $row['material_cost'];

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
            'price' => $price,
            'material_cost' => $materialCost,
            'profit' => $price - $materialCost,
            'performed_at' => CarbonImmutable::parse((string) $row['performed_at'])->toIso8601String(),
        ];
    }

    /**
     * Operational dashboard: no money at all. The manager sees how many
     * patients each service line has, today's activity and open tasks; every
     * financial figure lives in the reports section.
     *
     * @return array<string, mixed>
     */
    public function dashboard(): array
    {
        $now = CarbonImmutable::now();
        $todayStart = $now->startOfDay();
        $todayEnd = $now->endOfDay();
        $monthStart = $now->startOfMonth();
        $activityStart = $now->subDays(29)->startOfDay();

        // 8 weekly buckets starting on the Persian week's first day (Saturday).
        $weeksStart = $now->subWeeks(7)->startOfDay();
        $weeksStart = $weeksStart->subDays(($weeksStart->dayOfWeek + 1) % 7);

        $recent = DB::table('visits')
            ->leftJoin('customers', 'customers.id', '=', 'visits.customer_id')
            ->leftJoin('services', 'services.id', '=', 'visits.service_id')
            ->leftJoin('service_lines', 'service_lines.id', '=', 'visits.service_line_id')
            ->leftJoin('users', 'users.id', '=', 'visits.expert_id')
            ->orderByDesc('visits.performed_at')
            ->limit(6)
            ->get([
                'visits.id',
                'visits.performed_at',
                'customers.first_name',
                'customers.last_name',
                'customers.file_number',
                'services.name as service_name',
                'service_lines.name as service_line_name',
                'users.name as expert_name',
            ])
            ->map(fn ($row) => (array) $row)
            ->all();

        return [
            'today' => $this->activity($todayStart, $todayEnd),
            'month' => [
                ...$this->activity($monthStart, $now),
                'new_customers' => DB::table('customers')->whereBetween('created_at', [$monthStart, $now])->count(),
            ],
            'customers_total' => DB::table('customers')->count(),
            'lines' => $this->lineOverview($monthStart, $now, $activityStart),
            'trend_weeks' => $this->weeklyVisits($weeksStart, $now),
            'recent_visits' => $recent,
            'tasks' => $this->taskOverview(),
        ];
    }

    /**
     * @return array<string, int>
     */
    private function activity(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $row = (array) DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->selectRaw('count(*) as visits, count(distinct customer_id) as customers')
            ->first();

        return [
            'visits' => (int) ($row['visits'] ?? 0),
            'customers' => (int) ($row['customers'] ?? 0),
        ];
    }

    /**
     * Every active service line with its patient counts: how many customers are
     * attached to the line and how many were actually seen recently.
     *
     * @return array<int, array<string, mixed>>
     */
    private function lineOverview(CarbonImmutable $monthStart, CarbonImmutable $now, CarbonImmutable $activityStart): array
    {
        $linked = $this->linkedCustomerCounts();

        $month = DB::table('visits')
            ->whereBetween('performed_at', [$monthStart, $now])
            ->selectRaw('service_line_id, count(*) as visits, count(distinct customer_id) as customers')
            ->groupBy('service_line_id')
            ->get()
            ->keyBy('service_line_id');

        $active = DB::table('visits')
            ->whereBetween('performed_at', [$activityStart, $now])
            ->selectRaw('service_line_id, count(distinct customer_id) as customers')
            ->groupBy('service_line_id')
            ->get()
            ->keyBy('service_line_id');

        return DB::table('service_lines')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn ($line): array => [
                'service_line_id' => $line->id,
                'name' => $line->name,
                'customers' => (int) ($linked[$line->id] ?? 0),
                'visitors' => (int) ($active[$line->id]->customers ?? 0),
                'visits' => (int) ($month[$line->id]->visits ?? 0),
                'month_customers' => (int) ($month[$line->id]->customers ?? 0),
            ])
            ->values()
            ->all();
    }

    /**
     * Visit volume per week — no money, so the dashboard stays operational.
     *
     * @return array<int, array<string, mixed>>
     */
    private function weeklyVisits(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->get(['performed_at']);

        $buckets = [];
        foreach ($rows as $row) {
            $key = $this->bucketKey(CarbonImmutable::parse((string) $row->performed_at), 'weekly');
            $buckets[$key] = ($buckets[$key] ?? 0) + 1;
        }

        $points = [];
        $cursor = $this->bucketStart($from, 'weekly');
        while ($cursor <= $to) {
            $key = $cursor->toDateString();
            $points[] = ['period' => $key, 'visits' => $buckets[$key] ?? 0];
            $cursor = $this->nextBucket($cursor, 'weekly');
        }

        return $points;
    }

    /**
     * Today's task workload — the daily-tasks section owns the detail; the
     * dashboard only needs the counters.
     *
     * @return array<string, int>
     */
    private function taskOverview(): array
    {
        $today = CarbonImmutable::now()->toDateString();

        return [
            'due_today' => DB::table('tasks')->whereDate('due_date', $today)->whereIn('status', ['pending', 'in_progress'])->count(),
            'overdue' => DB::table('tasks')->whereDate('due_date', '<', $today)->whereIn('status', ['pending', 'in_progress'])->count(),
            'done_today' => DB::table('tasks')->whereDate('due_date', $today)->where('status', 'done')->count(),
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
