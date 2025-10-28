<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Classification
            $table->enum('type', ['house','plot','villa','apartment','furniture','material']);
            $table->enum('purpose', ['sale','rent'])->nullable();
            // Core
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            // Pricing
            $table->decimal('price', 12, 2)->nullable();
            $table->string('currency', 3)->default('RWF');
            $table->boolean('negotiable')->default(false);
            $table->enum('rent_period', ['daily','weekly','monthly','yearly'])->nullable();
            // Location
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('district_id')->nullable();
            $table->unsignedBigInteger('sector_id')->nullable();
            $table->string('address_text')->nullable();
            $table->string('neighborhood')->nullable();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            // Specs (for real estate mostly)
            $table->unsignedSmallInteger('bedrooms')->nullable();
            $table->unsignedSmallInteger('bathrooms')->nullable();
            $table->unsignedSmallInteger('parking_spaces')->nullable();
            $table->decimal('area_m2', 10, 2)->nullable();
            $table->unsignedSmallInteger('year_built')->nullable();
            $table->enum('condition', ['new','used','renovated','needs_renovation'])->nullable();
            $table->json('amenities')->nullable();
            // Furniture/Materials specifics
            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->enum('unit', ['piece','set','bag','ton','m3','m2','kg','other'])->nullable();
            $table->unsignedInteger('quantity_available')->nullable();
            // Contact
            $table->string('contact_phone')->nullable();
            $table->string('contact_whatsapp')->nullable();
            // Status & admin
            $table->enum('status', ['pending','approved','rejected'])->default('pending')->index();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->boolean('featured')->default(false)->index();
            $table->timestamp('featured_until')->nullable();
            $table->unsignedBigInteger('views_count')->default(0);
            // Misc
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
