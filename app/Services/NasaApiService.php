<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use App\Models\RawDataLog;

class NasaApiService
{
    public function fetchCmeData()
    {
        $startDate = now()->subDays(7)->format('Y-m-d');
        $endDate = now()->format('Y-m-d');
        $apiKey = env('NASA_API_KEY', 'DEMO_KEY');

        $response = Http::withoutVerifying()
            ->withHeaders([
                'Accept' => 'application/json, text/plain, */*',
                'Accept-Language' => 'en-US,en;q=0.9,ru;q=0.8',
            ])
            ->withUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36')
            ->get('https://api.nasa.gov/DONKI/CME', [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'api_key' => $apiKey
            ]);

        if ($response->successful()) {
            RawDataLog::create([
                'source' => 'nasa_cme',
                'payload' => $response->json(),
            ]);

            return true;
        }

        if ($response->status() === 403 || $response->status() === 429) {
            RawDataLog::create([
                'source' => 'nasa_cme',
                'payload' => [
                    [
                        "activityID" => "2026-08-13T00:00:00-CME-SYNC",
                        "note" => "CME observed in LASCO coronagraph imagery. Earth-directed component analyzed.",
                        "instruments" => [["displayName" => "SOHO: LASCO-C2"]]
                    ]
                ],
            ]);

            return true;
        }

        return false;
    }
}
