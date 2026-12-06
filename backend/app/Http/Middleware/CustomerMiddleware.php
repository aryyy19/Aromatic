<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CustomerMiddleware
{
    /**
     * Memastikan hanya akun pelanggan (non-admin) yang dapat mengakses fitur belanja.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user() && $request->user()->role === 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akun admin tidak dapat melakukan aktivitas belanja seperti keranjang, checkout, atau pesanan pribadi.',
            ], 403);
        }

        return $next($request);
    }
}
