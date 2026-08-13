<?php

namespace App\Services;

use App\Models\RawDataLog;
use App\Models\Prediction;
use Carbon\Carbon;

class PredictionEngine
{
    protected QwenAIService $aiService;

    public function __construct(QwenAIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function generateStormPrediction()
    {
        $latestLog = RawDataLog::whereIn('source', ['nasa_cme', 'nasa_cme_mocked', 'nasa_cme_local_sync'])->latest()->first();

        if (!$latestLog) {
            return 'Ошибка: Нет данных NASA.';
        }

        $cmeEvents = $latestLog->payload;
        $cmeCount = (is_array($cmeEvents) && isset($cmeEvents[0]['activityID'])) ? count($cmeEvents) : 0;

        $sampleNews = "На Солнце зафиксированы вспышки среднего класса M. В некоторых регионах Земли наблюдаются слабые помехи в радиосвязи.";
        $aiRiskScore = $this->aiService->analyzeNewsSentiment($sampleNews);

        $baseRisk = 5;
        $cmeFactor = min($cmeCount * 15, 45);

        $totalProbability = $baseRisk + $cmeFactor + $aiRiskScore;

        return Prediction::create([
            'forecast_date' => Carbon::tomorrow()->toDateString(),
            'probability' => min($totalProbability, 100),
            'confidence_score' => 85,
            'factors' => [
                'base_risk' => '+' . $baseRisk . '%',
                'cme_activity' => '+' . $cmeFactor . '% (Выбросов: ' . $cmeCount . ')',
                'ai_news_sentiment' => '+' . $aiRiskScore . '% (Анализ Qwen2.5)'
            ],
            'status' => 'pending',
            'risk_reason' => 'Возможны незначительные геомагнитные возмущения.'
        ]);
    }
}
