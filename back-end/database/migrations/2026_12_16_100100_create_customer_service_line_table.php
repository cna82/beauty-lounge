<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const INDEX = 'customers_service_line_id_index';

    public function up(): void
    {
        // A customer can belong to several service lines (shared patient), so
        // the single `customers.service_line_id` column becomes a pivot. The
        // only unique identifier of a customer is the file number.
        Schema::create('customer_service_line', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_line_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['customer_id', 'service_line_id']);
        });

        if (! Schema::hasColumn('customers', 'service_line_id')) {
            return;
        }

        $now = now();

        DB::table('customers')
            ->whereNotNull('service_line_id')
            ->orderBy('id')
            ->chunkById(200, function ($customers) use ($now): void {
                DB::table('customer_service_line')->insert(
                    collect($customers)->map(fn ($customer): array => [
                        'customer_id' => $customer->id,
                        'service_line_id' => $customer->service_line_id,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ])->all(),
                );
            });

        // SQLite refuses to drop a column that is still covered by a foreign
        // key or an index, so both are removed first when they exist.
        if ($this->hasForeignKey()) {
            Schema::table('customers', function (Blueprint $table): void {
                $table->dropForeign(['service_line_id']);
            });
        }

        if ($this->hasIndex()) {
            Schema::table('customers', function (Blueprint $table): void {
                $table->dropIndex(self::INDEX);
            });
        }

        Schema::table('customers', function (Blueprint $table): void {
            $table->dropColumn('service_line_id');
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('customers', 'service_line_id')) {
            Schema::table('customers', function (Blueprint $table): void {
                $table->foreignId('service_line_id')->nullable()->constrained()->nullOnDelete();
                $table->index('service_line_id', self::INDEX);
            });

            $links = DB::table('customer_service_line')->orderBy('id')->get();

            foreach ($links as $link) {
                DB::table('customers')
                    ->where('id', $link->customer_id)
                    ->whereNull('service_line_id')
                    ->update(['service_line_id' => $link->service_line_id]);
            }
        }

        Schema::dropIfExists('customer_service_line');
    }

    private function hasForeignKey(): bool
    {
        return collect(Schema::getForeignKeys('customers'))
            ->contains(fn (array $key): bool => in_array('service_line_id', $key['columns'] ?? [], true));
    }

    private function hasIndex(): bool
    {
        return collect(Schema::getIndexes('customers'))
            ->contains(fn (array $index): bool => $index['name'] === self::INDEX);
    }
};
