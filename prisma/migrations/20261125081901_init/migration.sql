-- CreateTable
CREATE TABLE "kategori" (
    "id" SERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "tipe" VARCHAR(20) NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaksi" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "kategori_id" INTEGER NOT NULL,
    "keterangan" VARCHAR(255) NOT NULL,
    "nominal" DECIMAL(15,2) NOT NULL,
    "tanggal" DATE NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transaksi_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_tipe_key" ON "kategori"("nama", "tipe");

-- CreateIndex
CREATE INDEX "transaksi_user_id_idx" ON "transaksi"("user_id");

-- CreateIndex
CREATE INDEX "transaksi_kategori_id_idx" ON "transaksi"("kategori_id");

-- CreateIndex
CREATE INDEX "transaksi_user_id_tanggal_idx" ON "transaksi"("user_id", "tanggal");

-- AddForeignKey
ALTER TABLE "transaksi" ADD CONSTRAINT "transaksi_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaksi" ADD CONSTRAINT "transaksi_kategori_id_fkey" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
