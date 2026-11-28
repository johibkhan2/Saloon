<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OneUse extends Model
{
    use HasFactory;

    protected $table = 'one_uses';

    protected $fillable = [
        'oneuse_title', 'quantity', 'assigned_person', 'description', 'target_date', 'status'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'quantity' => 'integer',
        'target_date' => 'date'
    ];
}
