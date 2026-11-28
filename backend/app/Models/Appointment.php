<?php namespace App\Models; class Appointment extends Model { protected $fillable = [
        'user_id','title', 'one_to_many']; 
    /**
     * Many-to-One Relationship: Appointment belongsTo User
     */
    public function user()
    {
        return $this->belongsTo(\App\Models\User::class, 'user_id');
    }

}
