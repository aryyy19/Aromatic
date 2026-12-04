<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->registerPhp86CompatibilityErrorHandler();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }

    /**
     * Prevent PHP 8.6 future-compatibility warnings inside vendor packages
     * (e.g. "which will be required in PHP 9.0") from triggering 500 errors.
     */
    protected function registerPhp86CompatibilityErrorHandler(): void
    {
        $previousHandler = set_error_handler(function (
            int $level,
            string $message,
            string $file = '',
            int $line = 0,
            array $context = []
        ) use (&$previousHandler) {
            $normalizedFile = str_replace('\\', '/', $file);

            if (
                ($level === E_WARNING || $level === E_DEPRECATED) &&
                str_contains($normalizedFile, '/vendor/') &&
                str_contains($message, 'which will be required in PHP 9.0')
            ) {
                return true;
            }

            if (is_callable($previousHandler)) {
                $handled = $previousHandler($level, $message, $file, $line, $context);
                if ($level === E_DEPRECATED || $level === E_USER_DEPRECATED) {
                    return true;
                }
                return $handled;
            }

            return false;
        });
    }
}
