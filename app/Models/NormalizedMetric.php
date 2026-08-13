<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NormalizedMetric extends Model
{
    protected $fillable = [
        'target_date', 
        'solar_wind_speed', 
        'has_cme', 
        'ai_sentiment_score'
    ];

    protected $casts = [
        'target_date' => 'date',
        'has_cme' => 'boolean',
    ];
}