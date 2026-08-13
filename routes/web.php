<?php

use App\Services\PredictionEngine;
use Illuminate\Support\Facades\Route;

Route::get('/test-engine', function (PredictionEngine $engine) {
    $prediction = $engine->generateStormPrediction();

    return response()->json($prediction);
});
