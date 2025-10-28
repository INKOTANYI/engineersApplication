<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('projects')) return;
        // Normalize any legacy value 'delivered' to 'finished' before changing enum
        try {
            DB::table('projects')->where('status', 'delivered')->update(['status' => 'finished']);
        } catch (\Throwable $e) {}

        // Alter enum to only allow 'idea','ongoing','finished' (MySQL/MariaDB)
        try {
            DB::statement("ALTER TABLE projects MODIFY COLUMN status ENUM('idea','ongoing','finished') NOT NULL DEFAULT 'idea'");
        } catch (\Throwable $e) {
            // If DB is not MySQL or enum change fails, leave as-is; validation already restricts values in app layer
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('projects')) return;
        // Optionally restore 'delivered' to enum list
        try {
            DB::statement("ALTER TABLE projects MODIFY COLUMN status ENUM('idea','ongoing','delivered','finished') NOT NULL DEFAULT 'idea'");
        } catch (\Throwable $e) {}
    }
};
