<?php

namespace App\Modules\Setting\Models;

use App\Modules\Setting\Enums\SettingType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property SettingType $type
 */
#[Fillable(['key', 'value', 'type'])]
class Setting extends Model
{
    protected $table = 'settings';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => SettingType::class,
        ];
    }
}
