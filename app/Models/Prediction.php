<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Prediction extends Model
{
    protected $fillable = [
        'forecast_date',
        'probability',
        'confidence_score',
        'factors',
        'status',
        'risk_reason'
    ];

    protected $casts = [
        'forecast_date' => 'date',
        'factors' => 'array',
    ];
}
