<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    // Memeriksa apakah pengguna memiliki role admin
    public function handle(Request $request, Closure $next): Response
    {
        // Jika pengguna bukan admin, tolak akses
        if (!$request->user() || $request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Hanya admin yang dapat mengakses fitur ini.',
            ], 403);
        }

        // Jika admin, lanjutkan ke proses berikutnya
        return $next($request);
    }
}
