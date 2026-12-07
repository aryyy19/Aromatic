<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CompareAiController extends Controller
{
    /**
     * Rekomendasi produk terbaik dari perbandingan menggunakan Gemini API
     * dengan input JSON terkompresi dan caching 24 jam agar hemat token.
     */
    public function recommend(Request $request)
    {
        $validated = $request->validate([
            'p' => 'required|array|size:2',
            'p.*.id' => 'required|integer',
            'p.*.n' => 'required|string|max:80',
            'p.*.b' => 'nullable|string|max:50',
            'p.*.g' => 'nullable|string|max:10',
            'p.*.t' => 'nullable|string|max:50',
            'p.*.pr' => 'required|numeric|min:0',
            'p.*.v' => 'nullable|integer|min:1',
            'p.*.nt' => 'nullable|string|max:120',
            'p.*.d' => 'nullable|string|max:120',
            'u' => 'nullable|string|max:120',
        ]);

        // Normalisasi dan urutkan berdasarkan id agar urutan berbeda tetap kena cache yang sama
        $products = collect($validated['p'])
            ->map(function (array $item) {
                return array_filter([
                    'id' => (int) $item['id'],
                    'n' => trim((string) $item['n']),
                    'b' => isset($item['b']) ? trim((string) $item['b']) : null,
                    'g' => isset($item['g']) ? trim((string) $item['g']) : null,
                    't' => isset($item['t']) ? trim((string) $item['t']) : null,
                    'pr' => (float) $item['pr'],
                    'v' => isset($item['v']) ? (int) $item['v'] : null,
                    'nt' => isset($item['nt']) ? trim((string) $item['nt']) : null,
                    'd' => isset($item['d']) ? trim((string) $item['d']) : null,
                ], fn ($val) => $val !== null && $val !== '');
            })
            ->sortBy('id')
            ->values()
            ->all();

        $preference = trim((string) ($validated['u'] ?? 'serbaguna'));
        if ($preference === '') {
            $preference = 'serbaguna';
        }

        // JSON input super ringkas tanpa spasi untuk dikirim ke Gemini
        $compactPayload = [
            'p' => $products,
            'u' => $preference,
        ];
        $compactJson = json_encode($compactPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $cacheKey = 'compare_ai_rec:' . hash('sha256', $compactJson);

        if ($cached = Cache::get($cacheKey)) {
            return response()->json([
                'data' => [
                    ...$cached,
                    'cached' => true,
                ],
            ]);
        }

        $apiKey = (string) config('services.gemini.key');
        $model = (string) config('services.gemini.model', 'gemini-3.5-flash-lite');
        $fallbackReason = $apiKey === '' ? 'GEMINI_API_KEY belum diisi di backend/.env.' : null;

        if ($apiKey !== '') {
            $geminiResponse = $this->callGemini($apiKey, $model, $compactJson, $products);
            if ($geminiResponse['result'] !== null) {
                Cache::put($cacheKey, $geminiResponse['result'], now()->addHours(24));

                return response()->json([
                    'data' => [
                        ...$geminiResponse['result'],
                        'cached' => false,
                    ],
                ]);
            }
            $fallbackReason = $geminiResponse['error'] ?? 'Gagal memanggil Gemini API.';
        }

        // Fallback lokal jika GEMINI_API_KEY belum diisi atau API gagal dijangkau
        $fallback = $this->buildFallbackRecommendation($products, $preference, $fallbackReason);

        return response()->json([
            'data' => [
                ...$fallback,
                'cached' => false,
            ],
        ]);
    }

    /**
     * Membuat rekomendasi deskripsi produk parfum untuk admin dengan input JSON hemat token.
     */
    public function generateProductDescription(Request $request)
    {
        $validated = $request->validate([
            'n' => 'required|string|max:150',
            'b' => 'nullable|string|max:100',
            'g' => 'nullable|string|max:15',
            't' => 'nullable|string|max:100',
            'v' => 'nullable|integer|min:1|max:65535',
            'hint' => 'nullable|string|max:120',
        ]);

        $compactPayload = array_filter([
            'n' => trim((string) $validated['n']),
            'b' => isset($validated['b']) ? trim((string) $validated['b']) : null,
            'g' => isset($validated['g']) ? trim((string) $validated['g']) : null,
            't' => isset($validated['t']) ? trim((string) $validated['t']) : null,
            'v' => isset($validated['v']) ? (int) $validated['v'] : null,
            'hint' => isset($validated['hint']) ? trim((string) $validated['hint']) : null,
        ], fn ($val) => $val !== null && $val !== '');

        $compactJson = json_encode($compactPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $cacheKey = 'admin_ai_desc:' . hash('sha256', $compactJson);

        if ($cached = Cache::get($cacheKey)) {
            return response()->json([
                'data' => [
                    ...$cached,
                    'cached' => true,
                ],
            ]);
        }

        $apiKey = (string) config('services.gemini.key');
        $model = (string) config('services.gemini.model', 'gemini-3.5-flash-lite');
        $fallbackReason = $apiKey === '' ? 'GEMINI_API_KEY belum diisi di backend/.env.' : null;

        if ($apiKey !== '') {
            $geminiResponse = $this->callGeminiDescription($apiKey, $model, $compactJson);
            if ($geminiResponse['result'] !== null) {
                Cache::put($cacheKey, $geminiResponse['result'], now()->addHours(24));

                return response()->json([
                    'data' => [
                        ...$geminiResponse['result'],
                        'cached' => false,
                    ],
                ]);
            }
            $fallbackReason = $geminiResponse['error'] ?? 'Gagal memanggil Gemini API.';
        }

        return response()->json([
            'data' => [
                ...$this->buildFallbackDescription($compactPayload, $fallbackReason),
                'cached' => false,
            ],
        ]);
    }

    protected function callGeminiDescription(string $apiKey, string $model, string $compactJson): array
    {
        $endpoint = sprintf(
            'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent',
            urlencode($model)
        );

        $prompt = 'Buat deskripsi produk e-commerce parfum dlm Bahasa Indonesia (2-3 kalimat elegan, 30-55 kata) '
            . 'berdasarkan JSON berikut. Gunakan "hint" jika ada. JSON: '
            . $compactJson;

        $generationConfig = [
            'temperature' => 0.45,
            'maxOutputTokens' => 160,
            'responseMimeType' => 'application/json',
            'responseSchema' => [
                'type' => 'OBJECT',
                'properties' => [
                    'description' => ['type' => 'STRING'],
                ],
                'required' => ['description'],
            ],
        ];

        if (str_contains($model, '2.5')) {
            $generationConfig['thinkingConfig'] = ['thinkingBudget' => 0];
        }

        try {
            $response = Http::timeout(12)
                ->withOptions(['verify' => config('services.gemini.ca_bundle')])
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [['text' => $prompt]],
                        ],
                    ],
                    'generationConfig' => $generationConfig,
                ]);

            if (!$response->successful()) {
                $apiError = $response->json('error.message') ?? ('HTTP ' . $response->status());
                Log::warning('Gemini product description error', [
                    'status' => $response->status(),
                    'model' => $model,
                    'message' => $apiError,
                ]);

                return [
                    'result' => null,
                    'error' => "Gemini API ({$model}): {$apiError}",
                ];
            }

            $text = $response->json('candidates.0.content.parts.0.text');
            $parsed = is_string($text) ? json_decode($text, true) : null;
            if (!is_array($parsed) || empty($parsed['description'])) {
                return [
                    'result' => null,
                    'error' => 'Format deskripsi dari Gemini tidak valid.',
                ];
            }

            $usage = $response->json('usageMetadata') ?? [];

            return [
                'result' => [
                    'description' => trim((string) $parsed['description']),
                    'source' => 'gemini',
                    'model' => $model,
                    'token_usage' => [
                        'input_tokens' => (int) ($usage['promptTokenCount'] ?? 0),
                        'output_tokens' => (int) ($usage['candidatesTokenCount'] ?? 0),
                        'total_tokens' => (int) ($usage['totalTokenCount'] ?? 0),
                    ],
                ],
                'error' => null,
            ];
        } catch (\Throwable $e) {
            Log::warning('Gemini product description exception', ['message' => $e->getMessage()]);

            return [
                'result' => null,
                'error' => 'Koneksi ke Gemini API gagal: ' . $e->getMessage(),
            ];
        }
    }

    protected function buildFallbackDescription(array $compactPayload, ?string $reason = null): array
    {
        $name = $compactPayload['n'];
        $brand = !empty($compactPayload['b']) ? " dari {$compactPayload['b']}" : '';
        $type = !empty($compactPayload['t']) ? " dengan karakter {$compactPayload['t']}" : '';
        $genderMap = ['male' => 'pria', 'female' => 'wanita', 'unisex' => 'pria maupun wanita'];
        $gender = $genderMap[strtolower((string) ($compactPayload['g'] ?? 'unisex'))] ?? 'sehari-hari';
        $hint = !empty($compactPayload['hint']) ? " Ideal untuk {$compactPayload['hint']}." : '';

        return [
            'description' => "{$name}{$brand} menghadirkan komposisi aroma memikat{$type} yang dirancang untuk {$gender}. Memberikan kesan elegan dan percaya diri sepanjang hari.{$hint}",
            'source' => 'local',
            'fallback_reason' => $reason,
            'model' => null,
            'token_usage' => [
                'input_tokens' => 0,
                'output_tokens' => 0,
                'total_tokens' => 0,
            ],
        ];
    }

    protected function callGemini(string $apiKey, string $model, string $compactJson, array $products): array
    {
        $endpoint = sprintf(
            'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent',
            urlencode($model)
        );

        // Prompt sehemat mungkin; data dikirim sebagai JSON minifikasi
        $prompt = 'Bandingkan 2 parfum pada JSON berikut sesuai preferensi "u". '
            . 'Pilih 1 "id" terbaik, isi "s" dengan 1 kalimat alasan singkat dlm Bahasa Indonesia (maks 22 kata), '
            . 'dan "tag" label keunggulan (maks 3 kata): '
            . $compactJson;

        $generationConfig = [
            'temperature' => 0.3,
            'maxOutputTokens' => 120,
            'responseMimeType' => 'application/json',
            'responseSchema' => [
                'type' => 'OBJECT',
                'properties' => [
                    'id' => ['type' => 'INTEGER'],
                    's' => ['type' => 'STRING'],
                    'tag' => ['type' => 'STRING'],
                ],
                'required' => ['id', 's', 'tag'],
            ],
        ];

        // Gemini 2.5 mendukung thinkingBudget: 0, sedangkan seri 3.x menolaknya (400 INVALID_ARGUMENT)
        if (str_contains($model, '2.5')) {
            $generationConfig['thinkingConfig'] = ['thinkingBudget' => 0];
        }

        $body = [
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => [
                        ['text' => $prompt],
                    ],
                ],
            ],
            'generationConfig' => $generationConfig,
        ];

        try {
            $response = Http::timeout(12)
                ->withOptions(['verify' => config('services.gemini.ca_bundle')])
                ->withHeaders([
                    'x-goog-api-key' => $apiKey,
                    'Content-Type' => 'application/json',
                ])
                ->post($endpoint, $body);

            if (!$response->successful()) {
                $apiError = $response->json('error.message') ?? ('HTTP ' . $response->status());
                Log::warning('Gemini compare API error', [
                    'status' => $response->status(),
                    'model' => $model,
                    'message' => $apiError,
                ]);

                return [
                    'result' => null,
                    'error' => "Gemini API ({$model}): {$apiError}",
                ];
            }

            $json = $response->json();
            $text = $json['candidates'][0]['content']['parts'][0]['text'] ?? null;
            if (!is_string($text) || trim($text) === '') {
                return [
                    'result' => null,
                    'error' => 'Respons Gemini kosong.',
                ];
            }

            $parsed = json_decode($text, true);
            if (!is_array($parsed) || !isset($parsed['id'], $parsed['s'])) {
                return [
                    'result' => null,
                    'error' => 'Format JSON dari Gemini tidak sesuai.',
                ];
            }

            $validIds = array_column($products, 'id');
            $recommendedId = in_array((int) $parsed['id'], $validIds, true)
                ? (int) $parsed['id']
                : (int) $validIds[0];

            $usage = $json['usageMetadata'] ?? [];

            return [
                'result' => [
                    'recommended_product_id' => $recommendedId,
                    'summary' => trim((string) $parsed['s']),
                    'badge' => trim((string) ($parsed['tag'] ?? 'Pilihan AI')),
                    'source' => 'gemini',
                    'model' => $model,
                    'token_usage' => [
                        'input_tokens' => (int) ($usage['promptTokenCount'] ?? 0),
                        'output_tokens' => (int) ($usage['candidatesTokenCount'] ?? 0),
                        'total_tokens' => (int) ($usage['totalTokenCount'] ?? 0),
                    ],
                ],
                'error' => null,
            ];
        } catch (\Throwable $e) {
            Log::warning('Gemini compare API exception', ['message' => $e->getMessage()]);

            return [
                'result' => null,
                'error' => 'Koneksi ke Gemini API gagal: ' . $e->getMessage(),
            ];
        }
    }

    protected function buildFallbackRecommendation(array $products, string $preference, ?string $reason = null): array
    {
        $pref = mb_strtolower($preference);

        // Pilih skor sederhana berdasarkan preferensi agar tetap berguna sebelum API key diisi
        $scored = collect($products)->map(function (array $p) use ($pref) {
            $score = 0;
            $type = mb_strtolower((string) ($p['t'] ?? ''));
            $notes = mb_strtolower((string) ($p['nt'] ?? ''));
            $price = (float) ($p['pr'] ?? 0);

            if (str_contains($pref, 'hemat') || str_contains($pref, 'murah')) {
                $score -= $price / 100000;
            } elseif (str_contains($pref, 'malam') || str_contains($pref, 'kencan')) {
                if (preg_match('/amber|vanilla|vanila|orchid|anggrek|woody|oud|spicy/i', $type . ' ' . $notes)) {
                    $score += 5;
                }
            } elseif (str_contains($pref, 'kerja') || str_contains($pref, 'siang')) {
                if (preg_match('/fresh|citrus|aquatic|bergamot|sea|floral/i', $type . ' ' . $notes)) {
                    $score += 5;
                }
            } elseif (str_contains($pref, 'hadiah')) {
                if (preg_match('/floral|rose|mawar|sweet|amber/i', $type . ' ' . $notes)) {
                    $score += 4;
                }
            }

            if (($p['v'] ?? 0) >= 90) {
                $score += 1;
            }

            return ['product' => $p, 'score' => $score];
        })->sortByDesc('score')->first();

        $chosen = $scored['product'] ?? $products[0];
        $typeLabel = $chosen['t'] ?? 'aroma seimbang';

        return [
            'recommended_product_id' => (int) $chosen['id'],
            'summary' => "{$chosen['n']} paling pas untuk kebutuhan {$preference} berkat karakter {$typeLabel} yang mudah disukai.",
            'badge' => 'Rekomendasi Cepat',
            'source' => 'local',
            'fallback_reason' => $reason,
            'model' => null,
            'token_usage' => [
                'input_tokens' => 0,
                'output_tokens' => 0,
                'total_tokens' => 0,
            ],
        ];
    }
}
