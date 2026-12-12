<?php

namespace App\Modules\Identity\Controllers\Admin;

use App\Models\User;
use App\Modules\Identity\Requests\SyncExpertServicesRequest;
use App\Modules\Identity\Requests\UpdateExpertRequest;
use App\Modules\Identity\Resources\ExpertDetailResource;
use App\Modules\Identity\Resources\ExpertResource;
use Illuminate\Http\JsonResponse;

class ExpertController
{
    public function index(): JsonResponse
    {
        $experts = User::query()
            ->role('expert')
            ->select('id', 'name', 'phone')
            ->orderBy('name')
            ->get();

        return ExpertResource::collection($experts)->response();
    }

    public function show(User $expert): JsonResponse
    {
        return (new ExpertDetailResource($this->load($expert)))->response();
    }

    public function update(UpdateExpertRequest $request, User $expert): JsonResponse
    {
        $this->ensureExpert($expert);

        $profile = $expert->expertProfile()->firstOrCreate(['user_id' => $expert->id]);
        $profile->fill($request->validated())->save();

        return (new ExpertDetailResource($this->load($expert)))->response();
    }

    public function syncServices(SyncExpertServicesRequest $request, User $expert): JsonResponse
    {
        $this->ensureExpert($expert);

        $expert->services()->sync($request->validated('service_ids'));

        return (new ExpertDetailResource($this->load($expert)))->response();
    }

    private function load(User $expert): User
    {
        $this->ensureExpert($expert);

        // Ensure a profile row exists so the detail view is always complete.
        $expert->expertProfile()->firstOrCreate(['user_id' => $expert->id]);

        return $expert->load('expertProfile', 'services');
    }

    private function ensureExpert(User $expert): void
    {
        abort_unless($expert->hasRole('expert'), 404, 'کارشناس یافت نشد.');
    }
}
