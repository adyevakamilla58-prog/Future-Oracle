# Future Oracle
Future Oracle - это автоматизированный мониторинг космической погоды и прогнозирование вероятности геомагнитных бурь на основе данных NASA DONKI и нейросетевого анализа.

# Используемые данные
NASA DONKI API (CME): Данные о выбросах корональной массы (Coronal Mass Ejection).

Локальный фоллбэк (nasa_cme_local_sync): Резервный датасет на случай недоступности или блокировок шлюзов NASA API (ошибки 403 Forbidden).

Астрофизические сводки: Текстовые новости о солнечных вспышках для оценки контекста с помощью LLM.

# Как запустить
## Требования:
PHP 8.2+ и Composer

Node.js 18+ и NPM

MySQL 8.0+

Ollama (с моделью qwen2.5)

## Инструкция по запуску
Установите зависимости:
    composer install
    npm install

Запустите локальную модель Qwen2.5:
    ollama run qwen2.5

Настройте файл .env:
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=solar_storms
    DB_USERNAME=root
    DB_PASSWORD=

    NASA_API_KEY=DEMO_KEY
    OLLAMA_ENDPOINT=http://localhost:11434

Выполните миграции:
    php artisan migrate

Загрузите данные и сгенерируйте прогноз через Tinker:
    php artisan tinker

В консоли Tinker:
    app(App\Services\NasaApiService::class)->fetchCmeEvents();
    app(App\Services\PredictionEngine::class)->generateStormPrediction();

Запустите сервер и сборку фронтенда:
    php artisan serve
    npm run dev

# Устройство базы данных
## raw_data_logs
Хранение сырых ответов от внешних API и сервисов:
    id (bigint, primary key)  
    source (string) - идентификатор источника данных  
    payload (json) - исходный JSON-массив данных  
    created_at / updated_at (timestamp)  

## normalized_metrics
Промежуточная обработка и агрегация показателей за конкретный день:  
    id (bigint, primary key)  
    target_date (date) - целевая дата нормализованных данных  
    solar_wind_speed (float, nullable) - скорость солнечного ветра  
    has_cme (boolean, default: false) - наличие выбросов корональной массы  
    ai_sentiment_score (float, nullable) - балл анализа ии новостного фона  
    created_at / updated_at (timestamp)  

## predictions
Результаты работы математического движка и итоговый прогноз:  
    id (bigint, primary key)  
    forecast_date (date) - дата, на которую сформирован прогноз  
    probability (float) - итоговая вероятность геомагнитной бури  
    confidence_score (float) - показатель уверенности алгоритма  
    factors (json) - детализация взвешенных факторов риска  
    status (enum: 'pending', 'success', 'failed', default: 'pending') - статус генерации прогноза  
    risk_reason (text, nullable) - текстовое пояснение и выводы  
    created_at / updated_at (timestamp)  

# Алгоритм расчёта
Итоговая вероятность рассчитывается в сервисе PredictionEngine по формуле:

    TotalProbability=min(BaseRisk+CMEFactor+AIRiskScore,100)
BaseRisk (Базовый риск): Константа = 5%.

CMEFactor (Фактор CME): Зависит от количества обнаруженных выбросов (N 
cme):

    min(N(cme)×15,45)
AIRiskScore (Оценка ИИ): Надбавка риска (0–50%), рассчитываемая нейросетью на основе анализа новостного текста.

# Какие цифры должны сходиться:
При наличии 1 выброса CME (N 
cme = 1) и значении от нейросети AIRiskScore=2%:

Фактор:	                    Значение:
Базовый риск	            +5%
Активность CME (1 выброс)	+15%
Анализ новостей (Qwen2.5)	+2%
Итоговая вероятность	    22%

# Использование AI
Модель: Qwen2.5 (запущенная локально через Ollama).
Сервис: App\Services\QwenAIService.
