<?php
namespace App\Console\Commands;

use App\Models\RecurringTransaction;
use App\Services\Transaction\TransactionService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class RunRecurring extends Command
{
    protected $signature = 'recurring:run';
    protected $description = 'Jalankan transaksi berulang yang jatuh tempo';

    public function handle(TransactionService $service): int
    {
        $due = RecurringTransaction::where('is_active', true)->whereDate('next_execution_date', '<=', today())->pluck('id');
        foreach ($due as $id) {
            try {
                DB::transaction(function () use ($id, $service) {
                    $r = RecurringTransaction::lockForUpdate()->findOrFail($id);
                    while ($r->is_active && $r->next_execution_date->lte(today())) {
                        if ($r->end_date && $r->next_execution_date->gt($r->end_date)) {
                            $r->is_active = false;
                            break;
                        }
                        $service->create($r->user_id, [
                            'wallet_id' => $r->wallet_id, 'category_id' => $r->category_id,
                            'type' => $r->type, 'amount' => $r->amount, 'description' => $r->description,
                            'transaction_date' => $r->next_execution_date->toDateString(),
                        ]);
                        $d = $r->next_execution_date->copy();
                        $r->next_execution_date = match ($r->frequency) {
                            'daily' => $d->addDay(), 'weekly' => $d->addWeek(),
                            'monthly' => $d->addMonthNoOverflow(), 'yearly' => $d->addYearNoOverflow(),
                        };
                        $r->last_executed_at = now();
                    }
                    $r->save();
                });
            } catch (\Throwable $e) {
                report($e);
                $this->error("ID $id: {$e->getMessage()}");
            }
        }
        return self::SUCCESS;
    }
}
