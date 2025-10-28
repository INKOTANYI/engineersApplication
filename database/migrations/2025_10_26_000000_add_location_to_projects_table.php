<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            if (!Schema::hasColumn('projects', 'province_id')) {
                $table->foreignId('province_id')->nullable()->constrained('provinces')->nullOnDelete()->after('user_id');
            }
            if (!Schema::hasColumn('projects', 'district_id')) {
                $table->foreignId('district_id')->nullable()->constrained('districts')->nullOnDelete()->after('province_id');
            }
            if (!Schema::hasColumn('projects', 'sector_id')) {
                $table->foreignId('sector_id')->nullable()->constrained('sectors')->nullOnDelete()->after('district_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            if (Schema::hasColumn('projects', 'sector_id')) {
                $table->dropConstrainedForeignId('sector_id');
            }
            if (Schema::hasColumn('projects', 'district_id')) {
                $table->dropConstrainedForeignId('district_id');
            }
            if (Schema::hasColumn('projects', 'province_id')) {
                $table->dropConstrainedForeignId('province_id');
            }
        });
    }
};
