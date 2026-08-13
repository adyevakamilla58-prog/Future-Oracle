<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prediction;
use App\Services\PredictionEngine;
use Illuminate\Http\JsonResponse;

class PredictionController extends Controller
{
    /**
     * Получить самый свежий (актуальный) прогноз.
     */
    public function latest(PredictionEngine $engine): JsonResponse
    {
        $latest = Prediction::latest()->first();

        // Если прогнозов в базе еще нет — сгенерируем на лету
        if (!$latest) {
            $latest = $engine->generateStormPrediction();
        }

        return response()->json($latest);
    }

    /**
     * Получить историю последних прогнозов (для графиков и таблиц).
     */
    public function history(): JsonResponse
    {
        $history = Prediction::orderBy('created_at', 'desc')
            ->take(20)
            ->get();

        return response()->json($history);
    }

    /**
     * Ручной запуск генерации нового прогноза (для кнопки "Обновить" в UI).
     */
    public function generate(PredictionEngine $engine): JsonResponse
    {
        $prediction = $engine->generateStormPrediction();

        return response()->json([
            'message' => 'Прогноз успешно сформирован',
            'data' => $prediction,
        ]);
    }
}
