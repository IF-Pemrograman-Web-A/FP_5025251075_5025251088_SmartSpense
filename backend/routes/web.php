<?php

use Illuminate\Support\Facades\Route;

// Production: semua path non-API dilayani oleh React (SPA)
Route::fallback(fn () => is_file(public_path('index.html')) ? response()->file(public_path('index.html')) : abort(404));
