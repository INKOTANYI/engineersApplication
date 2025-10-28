<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DepartmentsSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();
        $departments = [
            'Computer Engineering',
            'Software Engineering',
            'Electrical Engineering',
            'Electronics & Telecommunication Engineering',
            'Mechanical Engineering',
            'Civil Engineering',
            'Environmental Engineering',
            'Biomedical Engineering',
            'Industrial Engineering',
            'Mechatronics Engineering',
        ];

        DB::table('departments')->whereNotIn('name', $departments)->delete();

        foreach ($departments as $name) {
            DB::table('departments')->updateOrInsert(
                ['name' => $name],
                ['name' => $name, 'created_at' => $now, 'updated_at' => $now]
            );
        }
    }
}
