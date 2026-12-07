<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    // Siapkan skema di memori sebelum transaksi pengujian dimulai.
    public function createApplication()
    {
        $app = parent::createApplication();
        $config = $app['config'];
        $config->set('database.default', 'sqlite');
        $config->set('database.connections.sqlite.database', ':memory:');
        $config->set('database.connections.sqlite.url', null);
        $app->make(\Illuminate\Contracts\Console\Kernel::class)->call('migrate');

        return $app;
    }
}
