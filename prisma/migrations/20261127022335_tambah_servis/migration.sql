-- CreateTable
CREATE TABLE "servis" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "nama_pelanggan" VARCHAR(100) NOT NULL,
    "jenis_servis" VARCHAR(100) NOT NULL,
    "biaya" DECIMAL(12,2) NOT NULL,
    "tanggal" DATE NOT NULL,
    "lunas" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "servis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "servis_user_id_idx" ON "servis"("user_id");

-- AddForeignKey
ALTER TABLE "servis" ADD CONSTRAINT "servis_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
