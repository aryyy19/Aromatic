<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Faq;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        $faqs = [
            [
                'question' => 'Apa itu Eau de Parfum?',
                'answer' => 'Eau de Parfum (EDP) memiliki konsentrasi minyak parfum yang relatif lebih tinggi dibandingkan EDT, sehingga umumnya memiliki ketahanan aroma lebih lama.',
            ],
            [
                'question' => 'Apa perbedaan EDP dan EDT?',
                'answer' => 'EDP umumnya memiliki konsentrasi minyak parfum lebih tinggi daripada EDT. Namun, ketahanan aroma juga dipengaruhi oleh formula, kulit, dan lingkungan.',
            ],
            [
                'question' => 'Bagaimana cara memilih parfum?',
                'answer' => 'Pilih parfum berdasarkan karakter aroma, aktivitas, preferensi pribadi, dan kondisi penggunaan. Anda juga dapat mencoba aroma terlebih dahulu.',
            ],
            [
                'question' => 'Bagaimana cara menggunakan parfum?',
                'answer' => 'Semprotkan parfum pada area kulit seperti pergelangan tangan dan leher. Hindari menggosok area tersebut setelah penyemprotan.',
            ],
            [
                'question' => 'Bagaimana cara menyimpan parfum?',
                'answer' => 'Simpan parfum di tempat sejuk dan kering, jauh dari sinar matahari langsung serta perubahan suhu ekstrem.',
            ],
            [
                'question' => 'Apakah parfum bisa digunakan setiap hari?',
                'answer' => 'Bisa. Pilih aroma dan intensitas yang sesuai dengan aktivitas serta lingkungan Anda.',
            ],
            [
                'question' => 'Bagaimana cara melakukan pemesanan?',
                'answer' => 'Pilih produk yang diinginkan, masukkan ke keranjang, kemudian lanjutkan ke proses checkout.',
            ],
            [
                'question' => 'Bagaimana metode pembayaran?',
                'answer' => 'Metode pembayaran yang tersedia mengikuti pilihan yang ditampilkan pada halaman checkout aplikasi.',
            ],
            [
                'question' => 'Bagaimana cara mengetahui stok parfum?',
                'answer' => 'Informasi stok dapat dilihat pada detail produk. Ketersediaan mengikuti data stok terbaru di sistem.',
            ],
            [
                'question' => 'Bagaimana mengetahui status pesanan?',
                'answer' => 'Pengguna dapat melihat status pesanan melalui halaman riwayat pesanan setelah login.',
            ],
        ];

        foreach ($faqs as $faq) {
            // Menghindari FAQ duplikat berdasarkan pertanyaan
            Faq::updateOrCreate(
                ['question' => $faq['question']],
                ['answer' => $faq['answer']]
            );
        }
    }
}
