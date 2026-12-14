<?php

namespace Database\Factories;

use App\Modules\PublicSite\Models\ContactMessage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContactMessage>
 */
class ContactMessageFactory extends Factory
{
    protected $model = ContactMessage::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'phone' => '0912'.fake()->numerify('#######'),
            'subject' => config('beautylounge.public_forms.contact_subjects.0', 'سؤال دربارهٔ خدمات'),
            'message' => fake()->paragraph(),
            'ip_address' => fake()->ipv4(),
            'user_agent' => 'PHPUnit',
            'is_read' => false,
        ];
    }
}
