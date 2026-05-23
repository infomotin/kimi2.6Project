<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tenant extends Model
{
    protected $fillable = [
        'name',
        'email',
        'subdomain',
        'is_active',
        'subscription_plan',
        'subscription_expires_at',
        'stripe_customer_id',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'subscription_expires_at' => 'datetime',
        ];
    }

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function hotels()
    {
        return $this->hasMany(Hotel::class);
    }

    public function isSubscribed(): bool
    {
        return $this->is_active && $this->subscription_expires_at?->isFuture();
    }
}
