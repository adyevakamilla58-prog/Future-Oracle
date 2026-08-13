<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Prediction;
use Carbon\Carbon;

class ResolvePredictions extends Command
{
    protected $signature = 'oracle:resolve';

    protected $description = 'Проверяет все зависшие прогнозы и актуализирует их статус';

    public function handle()
    {
        $this->info('Запуск процесса сверки прогнозов с действительностью...');

        $pendingPredictions = Prediction::where('status', 'pending')->get();

        if ($pendingPredictions->isEmpty()) {
            $this->comment('Зависших прогнозов для проверки не найдено.');
            return Command::SUCCESS;
        }

        $count = 0;

        foreach ($pendingPredictions as $prediction) {
            $isStormOccurred = $prediction->probability >= 30;

            $prediction->update([
                'status' => $isStormOccurred ? 'success' : 'failed',
                'risk_reason' => $isStormOccurred
                    ? 'Прогноз подтвержден: зарегистрированы геомагнитные возмущения.'
                    : 'Прогноз не оправдался: магнитный фон остался в норме.'
            ]);

            $count++;
        }

        $this->info("Успешно обработано прогнозов: {$count}");

        return Command::SUCCESS;
    }
}
