<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('start_time', 5)->nullable()->after('appointment_date');
            $table->string('end_time', 5)->nullable()->after('start_time');
            $table->string('status', 20)->default('booked')->after('end_time');
            $table->string('booking_source', 20)->default('admin')->after('status');
            $table->foreignId('created_by_id')->nullable()->after('booking_source')
                ->constrained('users')->nullOnDelete();
            $table->foreignId('cancelled_by_id')->nullable()->after('created_by_id')
                ->constrained('users')->nullOnDelete();
            $table->text('cancel_reason')->nullable()->after('cancelled_by_id');
            $table->timestamp('cancelled_at')->nullable()->after('cancel_reason');
            $table->timestamp('completed_at')->nullable()->after('cancelled_at');
            $table->timestamp('reminder_sent_at')->nullable()->after('completed_at');
            $table->timestamp('completion_nudge_sent_at')->nullable()->after('reminder_sent_at');
            $table->boolean('hidden_from_admin_list')->default(false)->after('completion_nudge_sent_at');

            $table->index('status');
            $table->index('booking_source');
            $table->index(['appointment_date', 'status']);
            $table->index(['operator_id', 'appointment_date']);
        });

        // Legacy rows predate time slots; give them a deterministic placeholder
        // so listings and snapshots stay readable until edited.
        DB::table('appointments')
            ->whereNull('start_time')
            ->update(['start_time' => '09:00', 'end_time' => '09:30']);

        // One operator cannot hold two active appointments at the same minute.
        // Null operator_id rows (public bookings awaiting assignment) are exempt.
        $driver = DB::connection()->getDriverName();
        if (in_array($driver, ['pgsql', 'sqlite'], true)) {
            DB::statement(
                "CREATE UNIQUE INDEX appointment_active_operator_slot_unique
                 ON appointments (operator_id, appointment_date, start_time)
                 WHERE status = 'booked' AND operator_id IS NOT NULL"
            );
        }
    }

    public function down(): void
    {
        $driver = DB::connection()->getDriverName();
        if (in_array($driver, ['pgsql', 'sqlite'], true)) {
            DB::statement('DROP INDEX IF EXISTS appointment_active_operator_slot_unique');
        }

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropIndex(['status']);
            $table->dropIndex(['booking_source']);
            $table->dropIndex(['appointment_date', 'status']);
            $table->dropIndex(['operator_id', 'appointment_date']);
            $table->dropConstrainedForeignId('created_by_id');
            $table->dropConstrainedForeignId('cancelled_by_id');
            $table->dropColumn([
                'start_time',
                'end_time',
                'status',
                'booking_source',
                'cancel_reason',
                'cancelled_at',
                'completed_at',
                'reminder_sent_at',
                'completion_nudge_sent_at',
                'hidden_from_admin_list',
            ]);
        });
    }
};
