<?php

namespace App\Http\Controllers;

use App\Models\ScrapedData;
use App\Jobs\ScrapeCompetitorData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ScrapingController extends Controller
{
    public function index(): JsonResponse
    {
        $data = ScrapedData::where('company_id', auth()->user()->company_id)
            ->latest()
            ->get();

        return response()->json($data);
    }

    public function scrape(Request $request): JsonResponse
    {
        $request->validate([
            'urls' => 'required|array|min:1',
            'urls.*' => 'url',
        ]);

        foreach ($request->urls as $url) {
            ScrapeCompetitorData::dispatch(auth()->user()->company_id, $url);
        }

        return response()->json(['message' => 'Scraping jobs dispatched']);
    }

    public function downloadExport($filename)
    {
        $filePath = 'exports/' . $filename;

        if (!Storage::exists($filePath)) {
            return response()->json(['message' => 'File not found'], 404);
        }

        return response()->download(storage_path('app/' . $filePath));
    }

    // Updated export method
    public function export(): JsonResponse
    {
        try {
            if (!auth()->check()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Authentication required.'
                ], 401);
            }

            if (!auth()->user()->company_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'User company not found.'
                ], 400);
            }

            $data = ScrapedData::where('company_id', auth()->user()->company_id)->get();

            if ($data->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No scraped data found to export.'
                ], 404);
            }

            // Create exports directory
            $exportDirectory = storage_path('app/exports');
            if (!file_exists($exportDirectory)) {
                mkdir($exportDirectory, 0755, true);
            }

            $filename = 'scraped-data-' . auth()->user()->company_id . '-' . now()->format('Y-m-d-His') . '.csv';
            $filePath = storage_path('app/exports/' . $filename);

            $handle = fopen($filePath, 'w');
            if (!$handle) {
                throw new \Exception('Could not create CSV file.');
            }

            // Write BOM for Excel
            fwrite($handle, "\xEF\xBB\xBF");

            // Headers
            fputcsv($handle, ['Title', 'Description', 'Price', 'Date', 'Category', 'Source URL']);

            // Data
            foreach ($data as $row) {
                fputcsv($handle, [
                    $row->title ?? '',
                    $row->description ?? '',
                    $row->price ?? '',
                    $row->date ? $row->date->format('Y-m-d') : '',
                    $row->category ?? '',
                    $row->source_url ?? '',
                ]);
            }

            fclose($handle);

            // Return direct download URL
            return response()->json([
                'success' => true,
                'message' => 'Export completed successfully. Download will start automatically.',
                'download_url' => url("/api/export/download/{$filename}"),
                'filename' => $filename,
                'file_size' => filesize($filePath),
                'records_exported' => $data->count()
            ]);
        } catch (\Exception $e) {
            \Log::error('Export failed: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Export failed: ' . $e->getMessage()
            ], 500);
        }
    }
}
