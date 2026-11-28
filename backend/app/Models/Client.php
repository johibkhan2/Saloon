<?php namespace App\Models; class Client extends Model { protected $fillable = ['name']; 
    /**
     * One-to-Many Relationship: Client hasMany Appointment
     */
    public function appointments()
    {
        return $this->hasMany(\App\Models\Appointment::class, 'client_id');
    }

}
