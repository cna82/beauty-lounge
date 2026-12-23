<?php

namespace App\Modules\Report\Controllers\Admin;

use App\Modules\Report\Services\ReportService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\XLSX\Writer as XlsxWriter;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController
{
    public function __construct(private readonly ReportService $service) {}

    public function summary(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));

        return response()->json([
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            ...$this->service->summary($from, $to),
        ]);
    }

    public function trend(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));
        $granularity = $this->granularity($request);

        return response()->json([
            'granularity' => $granularity,
            'points' => $this->service->trend($from, $to, $granularity),
        ]);
    }

    public function lines(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));

        return response()->json([
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'lines' => $this->service->lines($from, $to),
        ]);
    }

    public function services(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));
        $lineId = $request->integer('service_line_id') ?: null;

        return response()->json(['services' => $this->service->services($from, $to, $lineId)]);
    }

    public function experts(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));
        $lineId = $request->integer('service_line_id') ?: null;
        $serviceId = $request->integer('service_id') ?: null;

        return response()->json([
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'experts' => $this->service->experts($from, $to, $lineId, $serviceId),
        ]);
    }

    /**
     * One row per performed visit, with the material cost entered for it.
     */
    public function visits(Request $request): JsonResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return response()->json($this->service->visitLedger($from, $to, $this->ledgerFilters($request), $perPage));
    }

    public function dashboard(): JsonResponse
    {
        return response()->json($this->service->dashboard());
    }

    public function export(Request $request): StreamedResponse|BinaryFileResponse
    {
        [$from, $to] = $this->service->range($request->query('from'), $request->query('to'));
        $type = (string) $request->query('type', 'revenue');
        if (! in_array($type, ['revenue', 'lines', 'services', 'experts', 'visits', 'customers'], true)) {
            $type = 'revenue';
        }
        $format = $request->query('format') === 'xlsx' ? 'xlsx' : 'csv';
        $lineId = $request->integer('service_line_id') ?: null;

        [$headers, $rows] = $this->exportData($type, $from, $to, $lineId, $this->ledgerFilters($request));
        $filename = "report-{$type}-{$from->toDateString()}_{$to->toDateString()}";

        if ($format === 'xlsx') {
            $path = tempnam(sys_get_temp_dir(), 'report').'.xlsx';
            $writer = new XlsxWriter;
            $writer->openToFile($path);
            $writer->addRow(Row::fromValues($headers));
            foreach ($rows as $row) {
                $writer->addRow(Row::fromValues($row));
            }
            $writer->close();

            return response()->download($path, "{$filename}.xlsx")->deleteFileAfterSend(true);
        }

        return response()->streamDownload(function () use ($headers, $rows): void {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }
            fwrite($handle, "\xEF\xBB\xBF"); // UTF-8 BOM for Excel
            fputcsv($handle, $headers);
            foreach ($rows as $row) {
                fputcsv($handle, $row);
            }
            fclose($handle);
        }, "{$filename}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @return array<string, mixed>
     */
    private function ledgerFilters(Request $request): array
    {
        return [
            'search' => $request->query('search'),
            'service_line_id' => $request->query('service_line_id'),
            'service_id' => $request->query('service_id'),
            'expert_id' => $request->query('expert_id'),
            'customer_id' => $request->query('customer_id'),
            'min_price' => $request->query('min_price'),
            'max_price' => $request->query('max_price'),
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array{0: array<int, string>, 1: array<int, array<int, mixed>>}
     */
    private function exportData(string $type, CarbonImmutable $from, CarbonImmutable $to, ?int $lineId, array $filters = []): array
    {
        return match ($type) {
            'lines' => [
                ['لاین', 'تعداد مشتری', 'تعداد خدمت', 'درآمد (تومان)', 'هزینهٔ مصرفی (تومان)', 'سود (تومان)'],
                array_map(fn ($row) => [$row['name'], $row['customers'], $row['visits'], $row['revenue'], $row['material_cost'], $row['profit']], $this->service->lines($from, $to)),
            ],
            'services' => [
                ['خدمت', 'لاین', 'تعداد', 'درآمد (تومان)', 'هزینهٔ مصرفی (تومان)', 'سود (تومان)'],
                array_map(fn ($row) => [$row['name'], $row['service_line'] ?? '-', $row['visits'], $row['revenue'], $row['material_cost'], $row['profit']], $this->service->services($from, $to, $lineId)),
            ],
            'experts' => [
                ['کارشناس', 'تعداد مشتری', 'تعداد خدمت', 'درآمد (تومان)', 'هزینهٔ مصرفی (تومان)', 'سود (تومان)'],
                array_map(fn ($row) => [$row['name'], $row['customers'], $row['visits'], $row['revenue'], $row['material_cost'], $row['profit']], $this->service->experts($from, $to, $lineId)),
            ],
            'visits', 'customers' => [
                ['مشتری', 'شمارهٔ پرونده', 'خدمت', 'لاین', 'کارشناس', 'مبلغ (تومان)', 'هزینهٔ مصرفی (تومان)', 'سود (تومان)', 'تاریخ خدمت'],
                array_map(fn ($row) => [
                    $row['customer']['full_name'],
                    $row['customer']['file_number'],
                    $row['service']['name'] ?? '-',
                    $row['service_line']['name'] ?? '-',
                    $row['expert']['name'] ?? '-',
                    $row['price'],
                    $row['material_cost'],
                    $row['profit'],
                    $row['performed_at'],
                ], $this->service->visitLedger($from, $to, ['service_line_id' => $lineId, ...$filters], 5000)['data']),
            ],
            default => [
                ['تاریخ', 'تعداد خدمت', 'درآمد (تومان)', 'هزینهٔ مصرفی (تومان)', 'سود (تومان)'],
                array_map(fn ($row) => [$row['period'], $row['visits'], $row['revenue'], $row['material_cost'], $row['profit']], $this->service->trend($from, $to, 'daily')),
            ],
        };
    }

    private function granularity(Request $request): string
    {
        $value = (string) $request->query('granularity', 'daily');

        return in_array($value, ['daily', 'weekly', 'monthly'], true) ? $value : 'daily';
    }
}
