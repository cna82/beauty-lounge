<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Contract expiry notifications
    |--------------------------------------------------------------------------
    |
    | How many days before a personnel contract ends the in-app notification
    | is created. The notification is unique per (personnel, contract end date),
    | so changing the end date (a renewal) starts a fresh cycle.
    |
    */

    'contract_expiry_notice_days' => (int) env('CONTRACT_EXPIRY_NOTICE_DAYS', 20),

    /*
    |--------------------------------------------------------------------------
    | Rate limits (requests per minute)
    |--------------------------------------------------------------------------
    |
    | Named limiters used across the admin API. Keep them configurable so the
    | values can be tuned per environment without a code change.
    |
    */

    'rate_limits' => [
        // Login/OTP attempts per minute per IP + identifier.
        'login' => (int) env('RATE_LIMIT_LOGIN', 5),
        // File uploads per minute per user.
        'uploads' => (int) env('RATE_LIMIT_UPLOADS', 10),
        // General admin API calls per minute per user.
        'api' => (int) env('RATE_LIMIT_API', 120),
    ],

    /*
    |--------------------------------------------------------------------------
    | Public showcase forms
    |--------------------------------------------------------------------------
    |
    | The public contact/booking endpoints are unauthenticated, so they are
    | throttled per IP and protected by a hidden honeypot field. Subjects must
    | stay in sync with the front-end `contactSubjects` list.
    |
    */

    'public_forms' => [
        'rate_limit_per_hour' => (int) env('PUBLIC_FORMS_RATE_LIMIT', 5),
        'booking_horizon_days' => (int) env('PUBLIC_BOOKING_HORIZON_DAYS', 90),
        'contact_subjects' => [
            'سؤال دربارهٔ خدمات',
            'رزرو و زمان‌بندی',
            'مشاورهٔ پیش از درمان',
            'همکاری و پیشنهاد',
            'انتقاد یا پیشنهاد',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Secure uploads
    |--------------------------------------------------------------------------
    */

    'files' => [
        'max_size_kb' => (int) env('UPLOAD_MAX_SIZE_KB', 5120),
        'preview_ttl_minutes' => (int) env('UPLOAD_PREVIEW_TTL_MINUTES', 60),
        'disk' => env('UPLOAD_DISK', 'local'),
    ],

];
