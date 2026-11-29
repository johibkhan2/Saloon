<?php namespace App\Models; class User extends Model { protected $fillable = ['name']; 
    /**
     * One-to-Many Relationship: User hasMany Service
     */
    public function services()
    {
        return $this->hasMany(\App\Models\Service::class, 'user_id');
    }

}
