<?php

namespace Modules\Buku\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class BukuServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Buku';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'buku';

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
