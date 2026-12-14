<?php

namespace Database\Factories;

use App\Modules\PublicSite\Models\BookingRequest;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BookingRequest>
 */
class BookingRequestFactory extends Factory
{
    protected $model = BookingRequest::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'service' => 'laser-hair-removal',
            'service_name' => 'لیزر موهای زائد',
            'name' => fake()->name(),
            'phone' => '0912'.fake()->numerify('#######'),
            'preferred_date' => now()->addDays(3)->toDateString(),
            'preferred_time' => '13:00',
            'notes' => null,
            'status' => BookingRequest::STATUS_PENDING,
            'ip_address' => fake()->ipv4(),
            'user_agent' => 'PHPUnit',
            'is_read' => false,
        ];
    }
}
