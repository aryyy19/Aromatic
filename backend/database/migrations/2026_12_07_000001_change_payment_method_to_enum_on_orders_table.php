<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Membatasi metode pembayaran tanpa mengubah data pesanan yang sudah ada.
    public function up(): void
    {
        $paymentMethods = ['qris', 'transfer_bank'];

        // Periksa nilai secara persis, termasuk huruf besar dan kecil.
        // Hentikan migration jika data lama memerlukan persetujuan penyesuaian.
        foreach (DB::table('orders')->pluck('payment_method') as $paymentMethod) {
            if (!in_array($paymentMethod, $paymentMethods, true)) {
                throw new RuntimeException(
                    'Migration dihentikan: terdapat metode pembayaran selain qris dan transfer_bank. '
                    . 'Periksa data pesanan dan minta persetujuan sebelum menyesuaikannya.'
                );
            }
        }

        // Ubah hanya tipe kolom payment_method menjadi ENUM.
        Schema::table('orders', function (Blueprint $table) use ($paymentMethods) {
            $table->enum('payment_method', $paymentMethods)->change();
        });
    }

    // Kembalikan tipe kolom semula tanpa menghapus pesanan atau nilai pembayaran.
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_method', 50)->change();
        });
    }
};
