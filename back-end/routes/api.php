<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (prefix: /api/v1)
|--------------------------------------------------------------------------
|
| Domain routes are registered per module. This file only wires the
| shared foundation (health check, version). Add module route files here
| as each module is implemented.
|
*/

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'version' => 'v1',
]));
