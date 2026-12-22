<?php
namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiTest extends TestCase
{
    use RefreshDatabase;

    private function user(): void { Sanctum::actingAs(User::factory()->create()); }
    private function wallet(string $name = 'Kas'): int { return $this->postJson('/api/v1/wallets', ['name'=>$name,'type'=>'cash','initial_balance'=>100000])->assertCreated()->json('data.id'); }
    private function category(): int { return $this->postJson('/api/v1/categories', ['name'=>'Uji'.uniqid(),'type'=>'expense'])->assertCreated()->json('data.id'); }
    private function expense(int $w, int $c, int $amount) { return $this->postJson('/api/v1/transactions', ['wallet_id'=>$w,'category_id'=>$c,'type'=>'expense','amount'=>$amount,'transaction_date'=>today()->toDateString()]); }
    private function balance(int $w): float { return (float) $this->getJson("/api/v1/wallets/$w")->json('data.current_balance'); }

    public function test_health_check(): void
    {
        $this->getJson('/api/v1/health')->assertOk();
    }

    public function test_register_mengembalikan_token(): void
    {
        $this->postJson('/api/v1/register', ['name'=>'N','email'=>'n@x.test','password'=>'password123','password_confirmation'=>'password123'])->assertSuccessful()->assertJsonStructure(['data'=>['token']]);
    }

    public function test_login_password_salah_ditolak(): void
    {
        $u = User::factory()->create(); $this->postJson('/api/v1/login', ['email'=>$u->email,'password'=>'salah-sekali'])->assertStatus(422);
    }

    public function test_tanpa_token_ditolak(): void
    {
        $this->getJson('/api/v1/wallets')->assertStatus(401);
    }

    public function test_crud_dompet(): void
    {
        $this->user(); $this->wallet("Utama"); $id = $this->wallet(); $this->getJson("/api/v1/wallets/$id")->assertOk(); $this->putJson("/api/v1/wallets/$id", ['name'=>'Baru','type'=>'cash'])->assertOk(); $this->deleteJson("/api/v1/wallets/$id")->assertSuccessful();
    }

    public function test_pengeluaran_mengurangi_saldo(): void
    {
        $this->user(); $w = $this->wallet(); $this->expense($w, $this->category(), 25000)->assertCreated(); $this->assertEquals(75000, $this->balance($w));
    }

    public function test_hapus_transaksi_mengembalikan_saldo(): void
    {
        $this->user(); $w = $this->wallet(); $id = $this->expense($w, $this->category(), 25000)->json('data.id'); $this->deleteJson("/api/v1/transactions/$id")->assertSuccessful(); $this->assertEquals(100000, $this->balance($w));
    }

    public function test_nominal_nol_ditolak(): void
    {
        $this->user(); $this->expense($this->wallet(), $this->category(), 0)->assertStatus(422);
    }

    public function test_transfer_memindahkan_saldo(): void
    {
        $this->user(); $a = $this->wallet('A'); $b = $this->wallet('B'); $this->postJson('/api/v1/transfers', ['source_wallet_id'=>$a,'destination_wallet_id'=>$b,'amount'=>10000,'transfer_date'=>today()->toDateString()])->assertCreated(); $this->assertEquals(90000, $this->balance($a)); $this->assertEquals(110000, $this->balance($b));
    }

    public function test_data_akun_lain_tidak_terlihat(): void
    {
        $this->user(); $w = $this->wallet(); $this->user(); $this->getJson("/api/v1/wallets/$w")->assertNotFound();
    }

    public function test_semua_statistik_berhasil(): void
    {
        $this->user(); $this->expense($this->wallet(), $this->category(), 5000); foreach (['balance-trend','spending','income','cash-flow','category-breakdown','monthly','yearly','compare'] as $s) { $this->getJson("/api/v1/statistics/$s")->assertOk(); }
    }

    public function test_transaksi_berulang_dieksekusi(): void
    {
        $this->user(); $w = $this->wallet(); $this->postJson('/api/v1/recurring-transactions', ['wallet_id'=>$w,'category_id'=>$this->category(),'type'=>'expense','amount'=>500,'frequency'=>'monthly','start_date'=>today()->toDateString()])->assertCreated(); $this->artisan('recurring:run')->assertSuccessful(); $this->assertEquals(99500, $this->balance($w));
    }

    public function test_upload_bukan_gambar_ditolak(): void
    {
        $this->user(); $this->postJson('/api/v1/media', ['file'=>\Illuminate\Http\UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')])->assertStatus(422);
    }
}
