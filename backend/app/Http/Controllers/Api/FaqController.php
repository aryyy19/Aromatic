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
}
