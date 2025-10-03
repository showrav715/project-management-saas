<?php

namespace App\Jobs;

use App\Models\ScrapedData;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ScrapeCompetitorData implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $timeout = 60;

    public function __construct(
        public int $companyId,
        public string $url
    ) {}

    public function handle(): void
    {
        try {
            $client = new Client([
                'timeout' => 30,
                'headers' => [
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                ]
            ]);

            $response = $client->get($this->url);
            $html = (string) $response->getBody();

            $data = $this->parseHtml($html);

            if ($data) {
                ScrapedData::create([
                    'company_id' => $this->companyId,
                    'source_url' => $this->url,
                    ...$data
                ]);
            }

            // Rate limiting
            sleep(2);
        } catch (RequestException $e) {
            Log::error("Scraping failed for {$this->url}: {$e->getMessage()}");
            $this->release(60); // Retry after 60 seconds
        }
    }

    private function parseHtml(string $html): ?array
    {
        // simple parsing 
        preg_match('/<title>(.*?)<\/title>/i', $html, $titleMatches);
        preg_match('/<meta name="description" content="(.*?)"/i', $html, $descMatches);

        $title = $titleMatches[1] ?? 'No Title';
        $description = $descMatches[1] ?? 'No Description';

        // if e-commerce site
        preg_match('/[$€£](\d+[.,]?\d*)/', $html, $priceMatches);
        $price = $priceMatches[1] ?? null;

        return [
            'title' => substr($title, 0, 255),
            'description' => substr($description, 0, 500),
            'price' => $price ? (float) str_replace(',', '', $price) : null,
            'date' => now(),
            'category' => $this->determineCategory($this->url),
            'metadata' => json_encode(['scraped_at' => now()->toISOString()]),
        ];
    }

    private function determineCategory(string $url): string
    {
        if (str_contains($url, 'blog') || str_contains($url, 'news')) {
            return 'blog';
        } elseif (str_contains($url, 'product') || str_contains($url, 'shop')) {
            return 'ecommerce';
        }

        return 'general';
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("Scraping job failed permanently: {$exception->getMessage()}");
    }
}
