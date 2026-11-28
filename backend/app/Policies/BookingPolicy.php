<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class BookingPolicy
{
    use HandlesAuthorization;

    /**
     * Admin and Owner have universal full access across all operations.
     */
    public function before(User $user, string $ability): ?bool
    {
        if (in_array(strtolower($user->role), ['admin', 'owner'], true)) {
            return true;
        }
        return null;
    }

    /**
     * Determine whether the customer can view the bookings list.
     * Customers can view their own records only.
     */
    public function viewAny(User $user): bool
    {
        return true; // Query is filtered by ScopeCustomerRecords
    }

    /**
     * Determine whether customer can view a specific booking record.
     */
    public function view(User $user, $booking): bool
    {
        return $booking->user_id === $user->id;
    }

    /**
     * Determine whether customer can create a new booking.
     */
    public function create(User $user): bool
    {
        return true; // Customers can freely book slots
    }

    /**
     * Determine whether customer can update their own booking.
     */
    public function update(User $user, $booking): bool
    {
        return $booking->user_id === $user->id;
    }

    /**
     * Determine whether customer can delete a booking.
     * Only Admin and Owner can delete booking records.
     */
    public function delete(User $user, $booking): bool
    {
        return false; // Customer cannot delete; admin/owner handled by before()
    }
}
