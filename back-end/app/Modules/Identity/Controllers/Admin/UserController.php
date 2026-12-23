<?php

namespace App\Modules\Identity\Controllers\Admin;

use App\Models\User;
use App\Modules\Identity\Requests\StoreUserRequest;
use App\Modules\Identity\Requests\UpdateUserRequest;
use App\Modules\Identity\Resources\UserResource;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Spatie\Permission\Models\Role;

class UserController
{
    public function index(Request $request): JsonResponse
    {
        $query = User::query()->with('roles');

        $search = trim((string) $request->query('search', ''));
        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $role = $request->query('role');
        if (is_string($role) && $role !== '') {
            $query->role($role);
        }

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        $this->applySort($query, $request);

        $users = $query->paginate($perPage)->withQueryString();

        return UserResource::collection($users)->response();
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::query()->create([
            'name' => $data['name'],
            'phone' => $data['phone'],
            'email' => $data['email'] ?? null,
            'phone_verified_at' => now(),
        ]);

        $user->assignRole($data['role']);

        return (new UserResource($user->load('roles')))->response()->setStatusCode(201);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $data = $request->validated();

        $user->fill(Arr::only($data, ['name', 'phone', 'email']))->save();

        if (isset($data['role'])) {
            $user->syncRoles([$data['role']]);
        }

        return (new UserResource($user->load('roles')))->response();
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()?->id === $user->id) {
            return response()->json(['message' => 'نمی‌توانید حساب خودتان را حذف کنید.'], 422);
        }

        if ($user->hasRole('admin') && User::query()->role('admin')->count() <= 1) {
            return response()->json(['message' => 'حداقل یک مدیر باید باقی بماند.'], 422);
        }

        $user->delete();

        return response()->json(['message' => 'کاربر حذف شد.']);
    }

    public function roles(): JsonResponse
    {
        return response()->json(['data' => Role::query()->orderBy('name')->pluck('name')]);
    }

    /**
     * Whitelisted server-side sorting. Unknown columns fall back to newest
     * accounts first.
     */
    private function applySort(Builder $query, Request $request): void
    {
        $sortBy = (string) $request->query('sort_by', 'id');
        $dir = $request->query('sort_dir') === 'desc' ? 'desc' : 'asc';

        match ($sortBy) {
            'name' => $query->orderBy('name', $dir),
            'phone' => $query->orderBy('phone', $dir),
            'created_at' => $query->orderBy('created_at', $dir),
            default => $query->orderByDesc('id'),
        };
    }
}
