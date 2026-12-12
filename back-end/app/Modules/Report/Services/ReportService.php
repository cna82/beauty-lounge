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
    public function experts(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $rows = DB::table('visits')
            ->whereBetween('performed_at', [$from, $to])
            ->whereNotNull('expert_id')
            ->selectRaw('expert_id, coalesce(sum(price), 0) as revenue, count(*) as visits, count(distinct customer_id) as customers')
            ->groupBy('expert_id')
            ->get();

        $names = DB::table('users')->pluck('name', 'id');

        return collect($rows)->map(function ($row) use ($names): array {
            $data = (array) $row;

            return [
                'expert_id' => $data['expert_id'],
                'name' => $names[$data['expert_id']] ?? 'کارشناس',
                'revenue' => (int) $data['revenue'],
                'visits' => (int) $data['visits'],
                'customers' => (int) $data['customers'],
            ];
        })->sortByDesc('revenue')->values()->all();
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
