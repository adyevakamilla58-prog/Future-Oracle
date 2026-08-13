<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RawDataLog extends Model
{
    protected $fillable = ['source', 'payload'];

    protected $casts = [
        'payload' => 'array',
    ];
}
