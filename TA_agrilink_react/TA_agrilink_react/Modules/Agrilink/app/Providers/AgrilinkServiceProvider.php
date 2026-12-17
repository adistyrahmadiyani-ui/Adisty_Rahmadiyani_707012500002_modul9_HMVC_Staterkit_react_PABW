<?php

namespace Modules\Agrilink\Providers;

use Nwidart\Modules\Support\ModuleServiceProvider;

class AgrilinkServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Agrilink';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'agrilink';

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
