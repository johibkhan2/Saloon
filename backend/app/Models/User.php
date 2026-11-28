<?php namespace App\Models; class User { protected $fillable = [
        'role','email'    'phoneno',
    ]; 
    public function isAdmin(): bool
    {
        return strtolower($this->role ?? '') === 'admin';
    }

    public function isOwner(): bool
    {
        return strtolower($this->role ?? '') === 'owner';
    }

    public function isCustomer(): bool
    {
        return strtolower($this->role ?? '') === 'customer';
    }

    public function hasRole(...$roles): bool
    {
        $current = strtolower($this->role ?? 'customer');
        if ($current === 'admin') return true;
        foreach ($roles as $r) {
            if (strtolower($r) === $current) return true;
        }
        return false;
    }

}
