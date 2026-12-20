<?php

namespace App\Modules\PublicSite\Controllers;

use App\Modules\PublicSite\Resources\PublicServiceResource;
use App\Modules\Service\Models\Service;
use Illuminate\Http\JsonResponse;

class PublicServiceController
{
    /**
     * Active services for the public showcase. Returns only display-safe fields
     * (no admin metadata) so the site can enrich prices when names/slugs match.
     */
    public function index(): JsonResponse
    {
        $services = Service::query()
            ->with('serviceLine')
            ->where('is_active', true)
            ->whereHas('serviceLine', fn ($query) => $query->where('is_active', true))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return PublicServiceResource::collection($services)->response();
    }
}
