<?php

namespace Modules\Profil\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class ProfilServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Profil';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'profil';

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
