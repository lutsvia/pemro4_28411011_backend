INSERT INTO "kategori" ("nama", "tipe") VALUES
  ('Servis', 'pemasukan'),
  ('Penjualan Sparepart', 'pemasukan'),
  ('Sparepart', 'pengeluaran'),
  ('Gaji', 'pengeluaran'),
  ('Operasional', 'pengeluaran')
ON CONFLICT ("nama", "tipe") DO NOTHING;