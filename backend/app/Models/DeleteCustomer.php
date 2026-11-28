<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DeleteCustomer extends Model
{
    use HasFactory;

    protected $table = 'delete_customers';

    protected $fillable = [
        'title', 'amount', 'assigned_person', 'description', 'target_date', 'status'
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'amount' => 'decimal:2',
        'target_date' => 'date'
    ];
}
