<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use App\Http\Resources\FaqResource;

class FaqController extends Controller
{
    // Menampilkan seluruh FAQ
    public function index()
    {
        $faqs = Faq::latest()->get();

        return FaqResource::collection($faqs);
    }

    // Kembalikan satu FAQ atau respons 404 jika ID tidak ditemukan.
    public function show($id): FaqResource
    {
        return new FaqResource(Faq::findOrFail($id));
    }
}
