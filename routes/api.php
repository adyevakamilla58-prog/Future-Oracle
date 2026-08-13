<?php

use App\Http\Controllers\Api\PredictionController;
use Illuminate\Support\Facades\Route;

Route::prefix('predictions')->group(function () {
    Route::get('/latest', [PredictionController::class, 'latest']);
    Route::get('/history', [PredictionController::class, 'history']);
    Route::post('/generate', [PredictionController::class, 'generate']);
});
