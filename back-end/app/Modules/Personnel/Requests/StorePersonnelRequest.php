<?php

namespace App\Modules\Personnel\Requests;

class StorePersonnelRequest extends PersonnelRequest
{
    protected function personnelId(): ?int
    {
        return null;
    }
}
