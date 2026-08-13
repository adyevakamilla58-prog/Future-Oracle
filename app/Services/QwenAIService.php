<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\RawDataLog;

class QwenAIService
{
    public function analyzeNewsSentiment(string $newsText): int
    {
        $prompt = "Оцени уровень космической угрозы по этим новостям от 0 до 20, где 20 — паника и сильнейшая буря, а 0 — всё идеально спокойно. Ответь ТОЛЬКО ЧИСЛОМ без дополнительных слов.\n\nНовости:\n" . $newsText;

        $response = Http::timeout(30)->post('http://localhost:11434/api/generate', [
            'model' => 'qwen2.5:0.5b',
            'prompt' => $prompt,
            'stream' => false,
        ]);

        if ($response->successful()) {

            RawDataLog::create([
                'source' => 'qwen_ai',
                'payload' => $response->json(),
            ]);

            $rawResponse = $response->json('response');

            preg_match('/\d+/', $rawResponse, $matches);
            $score = isset($matches[0]) ? (int) $matches[0] : 0;

            return min(max($score, 0), 20);
        }

        return 0;
    }
}
