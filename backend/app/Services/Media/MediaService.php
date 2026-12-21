<?php

namespace App\Services\Media;

use App\Models\Media;
use App\Models\Transaction;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class MediaService
{
    public function getAll(int $userId, array $filters = [])
    {
        return Media::query()
            ->where('user_id', $userId)
            ->with('transactions:id')
            ->when(
                isset($filters['transaction_id']),
                fn (Builder $query) => $query->whereHas(
                    'transactions',
                    fn (Builder $q) => $q->where('transactions.id', $filters['transaction_id'])
                )
            )
            ->latest()
            ->paginate($filters['per_page'] ?? 20);
    }

    public function upload(int $userId, UploadedFile $file, ?int $transactionId = null): Media
    {
        if ($transactionId !== null) {
            $ownsTransaction = Transaction::query()
                ->whereKey($transactionId)
                ->whereHas('wallet', fn (Builder $query) => $query->where('user_id', $userId))
                ->exists();

            if (!$ownsTransaction) {
                throw ValidationException::withMessages([
                    'transaction_id' => ['The selected transaction does not belong to you.'],
                ]);
            }
        }

        $path = $file->store("receipts/{$userId}", 'public');

        try {
            return DB::transaction(function () use ($userId, $file, $path, $transactionId) {
                $media = Media::create([
                    'user_id' => $userId,
                    'file_name' => $file->getClientOriginalName(),
                    'file_path' => $path,
                    'mime_type' => $file->getClientMimeType(),
                    'file_size' => $file->getSize(),
                ]);

                if ($transactionId !== null) {
                    $media->transactions()->syncWithoutDetaching([$transactionId]);
                }

                return $media->load('transactions:id');
            });
        } catch (\Throwable $e) {
            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
            }
            throw $e;
        }
    }

    public function delete(int $userId, int $mediaId): void
    {
        $media = Media::query()
            ->where('user_id', $userId)
            ->whereKey($mediaId)
            ->firstOrFail();

        $filePath = $media->file_path;
        $media->delete();

        if ($filePath && Storage::disk('public')->exists($filePath)) {
            Storage::disk('public')->delete($filePath);
        }
    }
}