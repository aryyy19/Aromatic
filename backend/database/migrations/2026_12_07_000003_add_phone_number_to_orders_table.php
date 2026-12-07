<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Tambahkan nomor telepon sebagai teks agar awalan 0 atau +62 tetap tersimpan.
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            // Izinkan NULL agar pesanan lama tetap dapat dibaca tanpa nomor buatan.
            $table->string('phone_number', 25)->nullable()->after('shipping_address');
        });
    }

    // Batalkan penambahan kolom; nomor telepon akan hilang jika rollback dijalankan.
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn('phone_number');
        });
    }
};
