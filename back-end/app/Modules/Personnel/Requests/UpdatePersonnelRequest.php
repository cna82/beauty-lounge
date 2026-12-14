<?php

namespace App\Modules\Personnel\Requests;

use App\Modules\Personnel\Models\Personnel;

class UpdatePersonnelRequest extends PersonnelRequest
{
    protected function personnelId(): ?int
    {
        $personnel = $this->route('personnel');

        return $personnel instanceof Personnel ? $personnel->id : null;
    }
}
