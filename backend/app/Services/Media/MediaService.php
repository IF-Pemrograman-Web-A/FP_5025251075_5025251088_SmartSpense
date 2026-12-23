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
            ->with(['transactions.wallet', 'transactions.category'])
            ->when(array_intersect_key($filters, array_flip(['wallet_id', 'category_id', 'type', 'start_date', 'end_date'])), fn (Builder $query, $f) => $query->whereHas('transactions', function (Builder $q) use ($f) {
                foreach (['wallet_id', 'category_id', 'type'] as $k) {
                    if (isset($f[$k])) $q->where("transactions.$k", $f[$k]);
                }
                if (isset($f['start_date'])) $q->whereDate('transaction_date', '>=', $f['start_date']);
                if (isset($f['end_date'])) $q->whereDate('transaction_date', '<=', $f['end_date']);
            }))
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

    public function getById(int $userId, int $mediaId): Media
    {
        return Media::query()
            ->where('user_id', $userId)
            ->whereKey($mediaId)
            ->with(['transactions.wallet', 'transactions.category'])
            ->firstOrFail();
    }

    public function replace(int $userId, int $mediaId, UploadedFile $file): Media
    {
        $media = Media::query()
            ->where('user_id', $userId)
            ->whereKey($mediaId)
            ->firstOrFail();

        $oldPath = $media->file_path;
        $newPath = $file->store("receipts/{$userId}", 'public');

        try {
            $media->update([
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $newPath,
                'mime_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
            ]);

            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }

            return $media->fresh(['transactions.wallet', 'transactions.category']);
        } catch (\Throwable $e) {
            if (Storage::disk('public')->exists($newPath)) {
                Storage::disk('public')->delete($newPath);
            }
            throw $e;
        }
    }

    public function getTransaction(int $userId, int $mediaId): ?Transaction
    {
        $media = $this->getById($userId, $mediaId);
        return $media->transactions->first();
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