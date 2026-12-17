<?php

namespace Modules\Peminjaman\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class PeminjamanServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Peminjaman';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'peminjaman';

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
