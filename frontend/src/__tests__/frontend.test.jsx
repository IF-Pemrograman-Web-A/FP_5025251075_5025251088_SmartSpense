import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { formatDate, formatRupiah, validateReceiptFile } from "../utils/format";
import ConfirmModal from "../components/ConfirmModal";
import Toast from "../components/Toast";

describe("SmartSpense Frontend Utilities & UI", () => {
  it("1. memformat angka positif ke format Rupiah dengan benar", () => {
    expect(formatRupiah(25000)).toContain("25.000");
  });

  it("2. menangani nilai 0 atau tidak valid pada formatRupiah", () => {
    expect(formatRupiah(0)).toContain("0");
    expect(formatRupiah(null)).toContain("0");
  });

  it("3. memformat tanggal ISO menjadi format tanggal Indonesia", () => {
    expect(formatDate("2026-12-22")).toMatch(/22.*Des.*2026/i);
  });

  it("4. mengembalikan tanda hubung jika tanggal kosong pada formatDate", () => {
    expect(formatDate("")).toBe("-");
    expect(formatDate(null)).toBe("-");
  });

  it("5. menolak file struk selain gambar JPG/PNG/WebP", () => {
    const pdfFile = new File(["dummy"], "struk.pdf", { type: "application/pdf" });
    expect(validateReceiptFile(pdfFile)).toMatch(/JPG, PNG, atau WebP/i);
  });

  it("6. menolak file struk lebih dari 5 MB", () => {
    const bigFile = new File([new ArrayBuffer(6 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });
    expect(validateReceiptFile(bigFile)).toMatch(/5 MB/i);
  });

  it("7. menerima file struk gambar PNG/WebP valid di bawah 5 MB", () => {
    const pngFile = new File(["img"], "struk.png", { type: "image/png" });
    const webpFile = new File(["img"], "struk.webp", { type: "image/webp" });
    expect(validateReceiptFile(pngFile)).toBeNull();
    expect(validateReceiptFile(webpFile)).toBeNull();
  });

  it("8. tidak merender ConfirmModal saat open bernilai false", () => {
    const { container } = render(
      <ConfirmModal open={false} title="Hapus" message="Yakin?" onConfirm={() => {}} onCancel={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("9. menampilkan ConfirmModal dan memanggil onConfirm saat tombol Hapus diklik", () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmModal open={true} title="Hapus Data" message="Yakin?" onConfirm={onConfirm} onCancel={() => {}} />
    );
    fireEvent.click(screen.getByText("Hapus"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("10. memanggil onCancel saat tombol Batal diklik atau tombol Escape ditekan", () => {
    const onCancel = vi.fn();
    render(
      <ConfirmModal open={true} title="Hapus Data" message="Yakin?" onConfirm={() => {}} onCancel={onCancel} />
    );
    fireEvent.click(screen.getByText("Batal"));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it("11. menampilkan pesan notifikasi pada Toast dan memanggil onClose saat ditutup", () => {
    const onClose = vi.fn();
    render(<Toast toast={{ message: "Transaksi berhasil", type: "success" }} onClose={onClose} />);
    expect(screen.getByText("Transaksi berhasil")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Tutup notifikasi"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("12. tidak merender Toast saat prop toast bernilai null", () => {
    const { container } = render(<Toast toast={null} onClose={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});