<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ChatbotController extends Controller
{
    // Menerima pertanyaan dari pengguna
    public function chat(Request $request)
    {
        // Validasi pertanyaan
        $request->validate([
            'question' => 'required|string|max:1000',
        ]);

        // Pertanyaan dari pengguna
        $question = $request->question;

        // Respons sementara sebelum integrasi Gemini
        return response()->json([
            'message' => 'Pertanyaan berhasil diterima.',
            'question' => $question,
            'answer' => 'Chatbot sedang dalam tahap pengembangan. ' .
                        'Integrasi Gemini AI akan segera tersedia.',
        ]);
    }
}
