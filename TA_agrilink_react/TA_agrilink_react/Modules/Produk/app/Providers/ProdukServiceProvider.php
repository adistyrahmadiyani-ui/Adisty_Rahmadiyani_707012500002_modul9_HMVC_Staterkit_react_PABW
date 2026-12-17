<?php

namespace Modules\Produk\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class ProdukServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Produk';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'produk';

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
