<?php namespace App\Models; class Service extends Model { protected $fillable = [
        'user_id','name']; 
    /**
     * Many-to-One Relationship: Service belongsTo User
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }

}
