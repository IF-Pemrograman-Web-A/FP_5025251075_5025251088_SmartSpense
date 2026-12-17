import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { formatRupiah, validateReceiptFile } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

describe("SmartSpense Frontend Utilities & UI", () => {
  it("memformat angka ke format Rupiah dengan benar", () => {
    expect(formatRupiah(25000)).toContain("25.000");
  });

  it("menolak file struk selain gambar JPG/PNG/WebP", () => {
    const pdfFile = new File(["dummy"], "struk.pdf", { type: "application/pdf" });
    expect(validateReceiptFile(pdfFile)).toMatch(/JPG, PNG, atau WebP/i);
  });

  it("menolak file struk lebih dari 5 MB", () => {
    const bigFile = new File([new ArrayBuffer(6 * 1024 * 1024)], "big.jpg", { type: "image/jpeg" });
    expect(validateReceiptFile(bigFile)).toMatch(/5 MB/i);
  });

  it("menerima file struk gambar valid di bawah 5 MB", () => {
    const okFile = new File(["img"], "struk.png", { type: "image/png" });
    expect(validateReceiptFile(okFile)).toBeNull();
  });

  it("menampilkan ConfirmModal dan memanggil onConfirm saat diklik", () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmModal open={true} title="Hapus Data" message="Yakin?" onConfirm={onConfirm} onCancel={() => {}} />
    );
    fireEvent.click(screen.getByText("Hapus"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("menampilkan pesan notifikasi pada Toast", () => {
    render(<Toast toast={{ message: "Transaksi berhasil", type: "success" }} onClose={() => {}} />);
    expect(screen.getByText("Transaksi berhasil")).toBeInTheDocument();
  });
});