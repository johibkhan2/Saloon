<?php

return [
    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID', 'sandbox-google-client-id'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET', 'sandbox-google-secret'),
        'redirect' => env('GOOGLE_REDIRECT_URI', 'http://localhost:8000/api/v1/auth/google/callback'),
    ],
    'facebook' => [
        'client_id' => env('FACEBOOK_CLIENT_ID', 'sandbox-facebook-client-id'),
        'client_secret' => env('FACEBOOK_CLIENT_SECRET', 'sandbox-facebook-secret'),
        'redirect' => env('FACEBOOK_REDIRECT_URI', 'http://localhost:8000/api/v1/auth/facebook/callback'),
    ],
    'discord' => [
        'client_id' => env('DISCORD_CLIENT_ID', 'sandbox-discord-client-id'),
        'client_secret' => env('DISCORD_CLIENT_SECRET', 'sandbox-discord-secret'),
        'redirect' => env('DISCORD_REDIRECT_URI', 'http://localhost:8000/api/v1/auth/discord/callback'),
    ],
    'linkedin' => [
        'client_id' => env('LINKEDIN_CLIENT_ID', 'sandbox-linkedin-client-id'),
        'client_secret' => env('LINKEDIN_CLIENT_SECRET', 'sandbox-linkedin-secret'),
        'redirect' => env('LINKEDIN_REDIRECT_URI', 'http://localhost:8000/api/v1/auth/linkedin/callback'),
    ],
];
