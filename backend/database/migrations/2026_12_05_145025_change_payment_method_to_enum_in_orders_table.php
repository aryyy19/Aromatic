<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Mengubah kolom payment_method menjadi ENUM('qris', 'transfer_bank')
    public function up(): void
    {
        // Menyesuaikan data pesanan lama agar sesuai dengan nilai ENUM baru
        DB::table('orders')
            ->where('payment_method', 'bank_transfer')
            ->update(['payment_method' => 'transfer_bank']);

        DB::table('orders')
            ->whereRaw('LOWER(payment_method) = ?', ['qris'])
            ->update(['payment_method' => 'qris']);

        // Mengubah tipe kolom payment_method pada tabel orders menjadi ENUM
        Schema::table('orders', function (Blueprint $table) {
            $table->enum('payment_method', ['qris', 'transfer_bank'])->change();
        });
    }

    // Mengembalikan tipe kolom payment_method menjadi string(50) jika rollback
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_method', 50)->change();
        });
    }
};
