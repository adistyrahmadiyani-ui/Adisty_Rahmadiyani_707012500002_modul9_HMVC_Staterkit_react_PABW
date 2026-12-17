<?php

namespace Modules\Pesanan\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class PesananServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Pesanan';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'pesanan';

    /**
     * Provider classes to register.
     *
     * @var string[]
     */
    protected array $providers = [
        EventServiceProvider::class,
        RouteServiceProvider::class,
    ];
}
