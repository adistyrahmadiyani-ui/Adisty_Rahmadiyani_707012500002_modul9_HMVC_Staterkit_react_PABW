export type Kategori = { id: number; nama_kategori: string };

export type Produk = {
    id: number;
    user_id: number | null;
    kategori_id: number;
    nama_produk: string;
    harga: number | string;
    stok: number;
    deskripsi: string | null;
    lokasi_petani: string;
    foto: string | null;
    sertifikat: string | null;
    foto_url: string | null;
    sertifikat_url: string | null;
    kategori?: Kategori;
};
