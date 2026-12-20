<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes (prefix: /api/v1)
|--------------------------------------------------------------------------
|
| Domain routes are registered per module. This file wires the shared
| foundation and includes each module's route file.
|
*/

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'version' => 'v1',
]));

require __DIR__.'/../app/Modules/Identity/routes.php';
require __DIR__.'/../app/Modules/Service/routes.php';
require __DIR__.'/../app/Modules/Setting/routes.php';
require __DIR__.'/../app/Modules/Scheduling/routes.php';
require __DIR__.'/../app/Modules/Customer/routes.php';
require __DIR__.'/../app/Modules/Appointment/routes.php';
require __DIR__.'/../app/Modules/Visit/routes.php';
require __DIR__.'/../app/Modules/Personnel/routes.php';
require __DIR__.'/../app/Modules/Notification/routes.php';
require __DIR__.'/../app/Modules/System/routes.php';
require __DIR__.'/../app/Modules/Report/routes.php';
require __DIR__.'/../app/Modules/PublicSite/routes.php';
require __DIR__.'/../app/Modules/Task/routes.php';
