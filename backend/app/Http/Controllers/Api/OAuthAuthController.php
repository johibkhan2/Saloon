<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class OAuthAuthController extends Controller
{
    /**
     * Supported OAuth providers and their display metadata.
     */
    protected array $providers = ["google", "facebook", "discord", "linkedin"];

    /**
     * Get list of all active OAuth authentication providers for the frontend UI.
     */
    public function getProviders(): JsonResponse
    {
        $metadata = [
            'google' => ['name' => 'Google / Gmail', 'icon' => '🇬', 'color' => '#EA4335', 'url' => '/api/v1/auth/google/redirect'],
            'facebook' => ['name' => 'Facebook', 'icon' => '📘', 'color' => '#1877F2', 'url' => '/api/v1/auth/facebook/redirect'],
            'discord' => ['name' => 'Discord', 'icon' => '👾', 'color' => '#5865F2', 'url' => '/api/v1/auth/discord/redirect'],
            'linkedin' => ['name' => 'LinkedIn', 'icon' => '💼', 'color' => '#0A66C2', 'url' => '/api/v1/auth/linkedin/redirect'],
            'github' => ['name' => 'GitHub', 'icon' => '🐙', 'color' => '#24292e', 'url' => '/api/v1/auth/github/redirect'],
            'apple' => ['name' => 'Apple', 'icon' => '🍎', 'color' => '#000000', 'url' => '/api/v1/auth/apple/redirect'],
            'twitter' => ['name' => 'X (Twitter)', 'icon' => '𝕏', 'color' => '#000000', 'url' => '/api/v1/auth/twitter/redirect']
        ];

        $active = [];
        foreach ($this->providers as $p) {
            $meta = $metadata[$p] ?? ['name' => ucfirst($p), 'icon' => '🌐', 'color' => '#64748b', 'url' => '/api/v1/auth/' . $p . '/redirect'];
            $active[] = array_merge(['provider_key' => $p], $meta);
        }

        return response()->json([
            'status' => 'success',
            'providers' => $active
        ]);
    }

    /**
     * Redirect to the provider's OAuth consent authorization screen.
     */
    public function redirectToProvider(string $provider): JsonResponse
    {
        if (!in_array($provider, $this->providers)) {
            return response()->json(['error' => 'Provider [' . $provider . '] is not supported.'], 400);
        }

        $authUrl = "https://oauth2.provider.com/auth?client_id=" . config('services.' . $provider . '.client_id') .
                   "&redirect_uri=" . urlencode(config('services.' . $provider . '.redirect')) .
                   "&response_type=code&scope=email+profile";

        return response()->json([
            'provider' => $provider,
            'auth_url' => $authUrl,
            'mode' => 'sandbox_simulator'
        ]);
    }

    /**
     * Handle the OAuth provider callback and authenticate or register the user.
     */
    public function handleProviderCallback(Request $request, string $provider): JsonResponse
    {
        if (!in_array($provider, $this->providers)) {
            return response()->json(['error' => 'Unsupported provider: ' . $provider], 400);
        }

        // Receive simulated or real OAuth token exchange data
        $socialEmail = $request->input('email', 'user.' . $provider . '@' . config('app.url', 'example.com'));
        $socialName = $request->input('name', ucfirst($provider) . ' Verified Member');
        $socialId = $request->input('provider_id', 'oauth_' . Str::random(16));
        $socialAvatar = $request->input('avatar', "https://ui-avatars.com/api/?name=" . urlencode($socialName) . "&background=0D8ABC&color=fff");

        // Find existing user by provider ID or email, or create new user
        $user = User::where('provider_name', $provider)
            ->where('provider_id', $socialId)
            ->first();

        if (!$user) {
            $user = User::where('email', $socialEmail)->first();
            if ($user) {
                // Link OAuth provider to existing user
                $user->update([
                    'provider_name' => $provider,
                    'provider_id' => $socialId,
                    'provider_avatar' => $socialAvatar,
                ]);
            } else {
                // Register new user via OAuth
                $user = User::create([
                    'name' => $socialName,
                    'email' => $socialEmail,
                    'password' => bcrypt(Str::random(24)),
                    'role' => 'customer',
                    'provider_name' => $provider,
                    'provider_id' => $socialId,
                    'provider_avatar' => $socialAvatar,
                    'status' => 'Active'
                ]);
            }
        }

        // Issue Laravel Sanctum API Token
        $token = method_exists($user, 'createToken')
            ? $user->createToken('oauth_' . $provider . '_token')->plainTextToken
            : Str::random(40);

        return response()->json([
            'status' => 'success',
            'message' => "Successfully authenticated with " . ucfirst($provider),
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'customer',
                'provider_name' => $provider,
                'provider_avatar' => $user->provider_avatar ?? $socialAvatar
            ]
        ], 200);
    }

    /**
     * Unlink OAuth provider from authenticated account.
     */
    public function disconnectProvider(Request $request, string $provider): JsonResponse
    {
        $user = Auth::user();
        if ($user && $user->provider_name === $provider) {
            $user->update([
                'provider_name' => null,
                'provider_id' => null,
                'provider_avatar' => null,
                'provider_token' => null,
                'provider_refresh_token' => null
            ]);
            return response()->json(['message' => 'Successfully disconnected ' . $provider . '.']);
        }

        return response()->json(['error' => 'Provider not connected.'], 404);
    }
}
