// Data awal
let barang = JSON.parse(localStorage.getItem('tokoHP_barang')) || [];
let transaksi = JSON.parse(localStorage.getItem('tokoHP_transaksi')) || [];
let settings = JSON.parse(localStorage.getItem('tokoHP_settings')) || { 
    namaToko: "Toko HP Saya", 
    tanggalBerdiri: new Date().toISOString().split('T')[0] 
};

// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    updateTotalHariIni();
    updateDaftarBarang();
    
    // Set tanggal hari ini di input
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pilihTanggal').value = today;
    
    // Tampilkan data contoh jika kosong
    if (barang.length === 0) {
        tambahDataContoh();
    }
    
    // Form handlers
    document.getElementById('formTambahBarang').addEventListener('submit', tambahBarangHandler);
    document.getElementById('formPenjualanManual').addEventListener('submit', penjualanManualHandler);
    
    // Event listener untuk perubahan tanggal laporan
    document.getElementById('pilihTanggal').addEventListener('change', function() {
        tampilkanLaporanHarian(this.value);
    });
    
    // Tampilkan laporan hari ini
    tampilkanLaporanHarian(today);
});

// Fungsi untuk update total hari ini
function updateTotalHariIni() {
    const today = new Date().toISOString().split('T')[0];
    const transaksiHariIni = transaksi.filter(t => t.tanggal === today);
    
    const totalPenjualan = transaksiHariIni.reduce((sum, t) => sum + t.total, 0);
    const totalKeuntungan = transaksiHariIni.reduce((sum, t) => sum + t.keuntungan, 0);
    
    document.getElementById('todaySales').textContent = formatRupiah(totalPenjualan);
    document.getElementById('todayProfit').textContent = formatRupiah(totalKeuntungan);
    document.getElementById('todayTransactions').textContent = transaksiHariIni.length;
}

// Format Rupiah
function formatRupiah(angka) {
    return 'Rp' + angka.toLocaleString('id-ID');
}

// Format angka biasa
function formatAngka(angka) {
    return angka.toLocaleString('id-ID');
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    
    if (modalId === 'modalDaftarBarang') {
        updateDaftarBarang();
    } else if (modalId === 'modalInputPenjualan') {
        tampilkanBarangUntukDijual();
    } else if (modalId === 'modalRekapPenjualan') {
        tampilkanRekapBulanan();
    }
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Ubah kategori berdasarkan jenis produk
function ubahKategori() {
    const jenis = document.getElementById('jenisProduk').value;
    const kategoriInput = document.getElementById('kategori');
    
    const kategoriMap = {
        'voucher': 'Voucher',
        'pulsa': 'Pulsa & Data',
        'token': 'Token',
        'pembayaran': 'Pembayaran',
        'aksesoris': 'Aksesoris',
        'servis': 'Jasa Servis',
        'ewallet': 'E-Wallet',
        'lainnya': 'Lainnya'
    };
    
    kategoriInput.value = kategoriMap[jenis] || '';
}

// Tambah barang baru
function tambahBarangHandler(e) {
    e.preventDefault();
    
    const jenis = document.getElementById('jenisProduk').value;
    const nama = document.getElementById('namaBarang').value;
    const modal = parseInt(document.getElementById('hargaModal').value) || 0;
    const jual = parseInt(document.getElementById('hargaJual').value) || 0;
    const stok = parseInt(document.getElementById('stokAwal').value) || 0;
    const kode = document.getElementById('kodeBarang').value || generateKode(nama);
    const kategori = document.getElementById('kategori').value;
    
    const barangBaru = {
        id: Date.now(),
        jenis: jenis,
        nama: nama,
        kategori: kategori,
        hargaModal: modal,
        hargaJual: jual,
        stok: stok,
        kode: kode,
        createdAt: new Date().toISOString()
    };
    
    barang.push(barangBaru);
    localStorage.setItem('tokoHP_barang', JSON.stringify(barang));
    
    alert(`Barang "${nama}" berhasil ditambahkan!`);
    document.getElementById('formTambahBarang').reset();
    ubahKategori();
    updateDaftarBarang();
    updateTotalHariIni();
}

// Generate kode otomatis
function generateKode(nama) {
    const words = nama.toUpperCase().split(' ');
    let kode = '';
    
    if (words.length >= 2) {
        kode = words[0].substring(0, 2) + words[1].substring(0, 2);
    } else {
        kode = words[0].substring(0, 4);
    }
    
    kode += Math.floor(100 + Math.random() * 900);
    return kode;
}

// Update daftar barang di tabel
function updateDaftarBarang() {
    const tbody = document.getElementById('tbodyBarang');
    const totalModalDiv = document.getElementById('totalModalBarang');
    
    if (barang.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <p>Belum ada barang/jasa. Tambahkan barang terlebih dahulu.</p>
                </td>
            </tr>
        `;
        totalModalDiv.innerHTML = '<p>Total nilai modal: Rp0</p>';
        return;
    }
    
    let totalModal = 0;
    let html = '';
    
    barang.forEach(item => {
        const untungPerUnit = item.hargaJual - item.hargaModal;
        totalModal += item.hargaModal * item.stok;
        
        html += `
            <tr>
                <td>${item.nama}</td>
                <td><span class="badge ${getBadgeClass(item.kategori)}">${item.kategori}</span></td>
                <td>${formatRupiah(item.hargaModal)}</td>
                <td>${formatRupiah(item.hargaJual)}</td>
                <td>${item.stok}</td>
                <td>${formatRupiah(untungPerUnit)}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
    totalModalDiv.innerHTML = `<h4>Total Nilai Modal di Gudang: ${formatRupiah(totalModal)}</h4>`;
}

// Tampilkan barang untuk dijual
function tampilkanBarangUntukDijual() {
    const listBarangDiv = document.getElementById('listBarang');
    
    if (barang.length === 0) {
        listBarangDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <p>Belum ada barang/jasa. Tambahkan barang terlebih dahulu.</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    barang.forEach(item => {
        const untung = item.hargaJual - item.hargaModal;
        
        html += `
            <div class="laporan-card" style="cursor: pointer; margin-bottom: 10px;" onclick="pilihBarangUntukDijual(${item.id})">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${item.nama}</strong>
                        <div style="font-size: 14px; color: #64748b;">
                            <span class="badge ${getBadgeClass(item.kategori)}">${item.kategori}</span>
                            Stok: ${item.stok}
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div>${formatRupiah(item.hargaJual)}</div>
                        <div style="font-size: 12px; color: #059669;">Untung: ${formatRupiah(untung)}</div>
                    </div>
                </div>
            </div>
        `;
    });
    
    listBarangDiv.innerHTML = html;
}

// Pilih barang untuk dijual
function pilihBarangUntukDijual(id) {
    const item = barang.find(b => b.id === id);
    
    if (!item) {
        alert('Barang tidak ditemukan!');
        return;
    }
    
    if (item.stok <= 0) {
        alert('Stok barang habis!');
        return;
    }
    
    const jumlah = prompt(`Masukkan jumlah ${item.nama} yang terjual:`, "1");
    const jumlahNum = parseInt(jumlah) || 1;
    
    if (jumlahNum <= 0) {
        alert('Jumlah harus lebih dari 0!');
        return;
    }
    
    if (jumlahNum > item.stok) {
        alert(`Stok tidak cukup! Stok tersedia: ${item.stok}`);
        return;
    }
    
    // Tampilkan form konfirmasi
    const totalHarga = item.hargaJual * jumlahNum;
    const totalModal = item.hargaModal * jumlahNum;
    const keuntungan = totalHarga - totalModal;
    
    const konfirmasi = confirm(`
        Konfirmasi Penjualan:
        ${item.nama}
        Jumlah: ${jumlahNum}
        Total Harga: ${formatRupiah(totalHarga)}
        Keuntungan: ${formatRupiah(keuntungan)}
        
        Simpan transaksi?
    `);
    
    if (konfirmasi) {
        // Simpan transaksi
        const transaksiBaru = {
            id: Date.now(),
            tanggal: new Date().toISOString().split('T')[0],
            barangId: item.id,
            namaBarang: item.nama,
            kategori: item.kategori,
            jumlah: jumlahNum,
            hargaJualSatuan: item.hargaJual,
            hargaModalSatuan: item.hargaModal,
            totalHarga: totalHarga,
            totalModal: totalModal,
            keuntungan: keuntungan,
            jenisTransaksi: 'tunai',
            createdAt: new Date().toISOString()
        };
        
        transaksi.push(transaksiBaru);
        
        // Update stok barang
        item.stok -= jumlahNum;
        
        // Simpan ke localStorage
        localStorage.setItem('tokoHP_barang', JSON.stringify(barang));
        localStorage.setItem('tokoHP_transaksi', JSON.stringify(transaksi));
        
        alert('Transaksi berhasil disimpan!');
        closeModal('modalInputPenjualan');
        updateTotalHariIni();
        tampilkanLaporanHarian(transaksiBaru.tanggal);
    }
}

// Penjualan manual (untuk barang/jasa yang tidak ada di daftar)
function penjualanManualHandler(e) {
    e.preventDefault();
    
    const nama = document.getElementById('namaManual').value;
    const hargaJual = parseInt(document.getElementById('hargaManual').value) || 0;
    const hargaModal = parseInt(document.getElementById('modalManual').value) || 0;
    const jumlah = parseInt(document.getElementById('jumlahManual').value) || 1;
    const jenis = document.getElementById('jenisManual').value;
    
    const totalHarga = hargaJual * jumlah;
    const totalModal = hargaModal * jumlah;
    const keuntungan = totalHarga - totalModal;
    
    // Simpan transaksi
    const transaksiBaru = {
        id: Date.now(),
        tanggal: new Date().toISOString().split('T')[0],
        barangId: null,
        namaBarang: nama,
        kategori: 'Manual',
        jumlah: jumlah,
        hargaJualSatuan: hargaJual,
        hargaModalSatuan: hargaModal,
        totalHarga: totalHarga,
        totalModal: totalModal,
        keuntungan: keuntungan,
        jenisTransaksi: jenis,
        createdAt: new Date().toISOString()
    };
    
    transaksi.push(transaksiBaru);
    localStorage.setItem('tokoHP_transaksi', JSON.stringify(transaksi));
    
    alert(`Transaksi manual "${nama}" berhasil disimpan!\nKeuntungan: ${formatRupiah(keuntungan)}`);
    document.getElementById('formPenjualanManual').reset();
    closeModal('modalInputPenjualan');
    updateTotalHariIni();
    tampilkanLaporanHarian(transaksiBaru.tanggal);
}

// Tampilkan laporan harian
function tampilkanLaporanHarian(tanggal) {
    const transaksiHariIni = transaksi.filter(t => t.tanggal === tanggal);
    const hasilLaporanDiv = document.getElementById('hasilLaporan');
    
    if (transaksiHariIni.length === 0) {
        hasilLaporanDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-bar"></i>
                <p>Tidak ada transaksi pada tanggal ${tanggal}</p>
            </div>
        `;
        return;
    }
    
    const totalPenjualan = transaksiHariIni.reduce((sum, t) => sum + t.totalHarga, 0);
    const totalModal = transaksiHariIni.reduce((sum, t) => sum + t.totalModal, 0);
    const totalKeuntungan = transaksiHariIni.reduce((sum, t) => sum + t.keuntungan, 0);
    
    let html = `
        <div class="laporan-card">
            <h4>Ringkasan ${tanggal}</h4>
            <div class="laporan-item">
                <span>Total Transaksi</span>
                <strong>${transaksiHariIni.length}</strong>
            </div>
            <div class="laporan-item">
                <span>Total Penjualan</span>
                <strong style="color: #2563eb;">${formatRupiah(totalPenjualan)}</strong>
            </div>
            <div class="laporan-item">
                <span>Total Modal</span>
                <strong>${formatRupiah(totalModal)}</strong>
            </div>
            <div class="laporan-item">
                <span>Total Keuntungan</span>
                <strong style="color: #059669;">${formatRupiah(totalKeuntungan)}</strong>
            </div>
        </div>
        
        <div class="laporan-card">
            <h4>Detail Transaksi</h4>
    `;
    
    transaksiHariIni.forEach((t, index) => {
        html += `
            <div class="laporan-item">
                <div>
                    <strong>${index + 1}. ${t.namaBarang}</strong>
                    <div style="font-size: 14px; color: #64748b;">
                        ${t.jumlah} x ${formatRupiah(t.hargaJualSatuan)} | ${t.jenisTransaksi}
                        <span class="badge ${getBadgeClass(t.kategori)}" style="margin-left: 10px;">${t.kategori}</span>
                    </div>
                </div>
                <div style="text-align: right;">
                    <div>${formatRupiah(t.totalHarga)}</div>
                    <div style="font-size: 14px; color: #059669;">Untung: ${formatRupiah(t.keuntungan)}</div>
                </div>
            </div>
        `;
    });
    
    html += `</div>`;
    hasilLaporanDiv.innerHTML = html;
}

// Tampilkan rekap bulanan
function tampilkanRekapBulanan() {
    const rekapBulananDiv = document.getElementById('rekapBulanan');
    
    if (transaksi.length === 0) {
        rekapBulananDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <p>Belum ada data transaksi untuk direkap.</p>
            </div>
        `;
        return;
    }
    
    // Kelompokkan transaksi per bulan
    const transaksiPerBulan = {};
    
    transaksi.forEach(t => {
        const bulan = t.tanggal.substring(0, 7); // Format: YYYY-MM
        if (!transaksiPerBulan[bulan]) {
            transaksiPerBulan[bulan] = {
                transaksi: [],
                totalPenjualan: 0,
                totalKeuntungan: 0
            };
        }
        
        transaksiPerBulan[bulan].transaksi.push(t);
        transaksiPerBulan[bulan].totalPenjualan += t.totalHarga;
        transaksiPerBulan[bulan].totalKeuntungan += t.keuntungan;
    });
    
    // Urutkan bulan dari terbaru
    const bulanSorted = Object.keys(transaksiPerBulan).sort().reverse();
    
    let html = '<div class="laporan-card">';
    
    bulanSorted.forEach(bulan => {
        const data = transaksiPerBulan[bulan];
        const jumlahTransaksi = data.transaksi.length;
        
        html += `
            <div class="laporan-item">
                <div>
                    <strong>${formatBulan(bulan)}</strong>
                    <div style="font-size: 14px; color: #64748b;">
                        ${jumlahTransaksi} transaksi
                    </div>
                </div>
                <div style="text-align: right;">
                    <div>${formatRupiah(data.totalPenjualan)}</div>
                    <div style="font-size: 14px; color: #059669;">Untung: ${formatRupiah(data.totalKeuntungan)}</div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    rekapBulananDiv.innerHTML = html;
}

// Format bulan (YYYY-MM menjadi "Januari 2024")
function formatBulan(bulanStr) {
    const [tahun, bulan] = bulanStr.split('-');
    const namaBulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    return `${namaBulan[parseInt(bulan) - 1]} ${tahun}`;
}

// Ubah tab pada input penjualan
function ubahTabPenjualan(tab) {
    document.querySelectorAll('#modalInputPenjualan .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#modalInputPenjualan .tab-content').forEach(c => c.classList.remove('active'));
    
    if (tab === 'barang') {
        document.querySelector('#modalInputPenjualan .tab:nth-child(1)').classList.add('active');
        document.getElementById('tabBarang').classList.add('active');
        tampilkanBarangUntukDijual();
    } else {
        document.querySelector('#modalInputPenjualan .tab:nth-child(2)').classList.add('active');
        document.getElementById('tabManual').classList.add('active');
    }
}

// Ubah tab pada rekap
function ubahTabRekap(tab) {
    document.querySelectorAll('#modalRekapPenjualan .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#modalRekapPenjualan .tab-content').forEach(c => c.classList.remove('active'));
    
    if (tab === 'bulanan') {
        document.querySelector('#modalRekapPenjualan .tab:nth-child(1)').classList.add('active');
        document.getElementById('tabBulanan').classList.add('active');
        tampilkanRekapBulanan();
    } else if (tab === 'kategori') {
        document.querySelector('#modalRekapPenjualan .tab:nth-child(2)').classList.add('active');
        document.getElementById('tabKategori').classList.add('active');
        tampilkanRekapKategori();
    } else {
        document.querySelector('#modalRekapPenjualan .tab:nth-child(3)').classList.add('active');
        document.getElementById('tabProduk').classList.add('active');
        tampilkanProdukTerlaris();
    }
}

// Tampilkan rekap per kategori
function tampilkanRekapKategori() {
    const rekapKategoriDiv = document.getElementById('rekapKategori');
    
    if (transaksi.length === 0) {
        rekapKategoriDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-pie"></i>
                <p>Belum ada data transaksi untuk direkap.</p>
            </div>
        `;
        return;
    }
    
    // Kelompokkan transaksi per kategori
    const transaksiPerKategori = {};
    
    transaksi.forEach(t => {
        const kategori = t.kategori;
        if (!transaksiPerKategori[kategori]) {
            transaksiPerKategori[kategori] = {
                transaksi: [],
                totalPenjualan: 0,
                totalKeuntungan: 0
            };
        }
        
        transaksiPerKategori[kategori].transaksi.push(t);
        transaksiPerKategori[kategori].totalPenjualan += t.totalHarga;
        transaksiPerKategori[kategori].totalKeuntungan += t.keuntungan;
    });
    
    // Urutkan berdasarkan total penjualan
    const kategoriSorted = Object.keys(transaksiPerKategori).sort((a, b) => 
        transaksiPerKategori[b].totalPenjualan - transaksiPerKategori[a].totalPenjualan
    );
    
    let html = '<div class="laporan-card">';
    
    kategoriSorted.forEach(kategori => {
        const data = transaksiPerKategori[kategori];
        const jumlahTransaksi = data.transaksi.length;
        
        html += `
            <div class="laporan-item">
                <div>
                    <strong>${kategori}</strong>
                    <div style="font-size: 14px; color: #64748b;">
                        ${jumlahTransaksi} transaksi
                    </div>
                </div>
                <div style="text-align: right;">
                    <div>${formatRupiah(data.totalPenjualan)}</div>
                    <div style="font-size: 14px; color: #059669;">Untung: ${formatRupiah(data.totalKeuntungan)}</div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    rekapKategoriDiv.innerHTML = html;
}

// Tampilkan produk terlaris
function tampilkanProdukTerlaris() {
    const rekapProdukDiv = document.getElementById('rekapProduk');
    
    if (transaksi.length === 0) {
        rekapProdukDiv.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-star"></i>
                <p>Belum ada data transaksi untuk direkap.</p>
            </div>
        `;
        return;
    }
    
    // Hitung total penjualan per produk
    const produkStats = {};
    
    transaksi.forEach(t => {
        const nama = t.namaBarang;
        if (!produkStats[nama]) {
            produkStats[nama] = {
                nama: nama,
                jumlahTerjual: 0,
                totalPenjualan: 0,
                totalKeuntungan: 0
            };
        }
        
        produkStats[nama].jumlahTerjual += t.jumlah;
        produkStats[nama].totalPenjualan += t.totalHarga;
        produkStats[nama].totalKeuntungan += t.keuntungan;
    });
    
    // Konversi ke array dan urutkan
    const produkArray = Object.values(produkStats);
    produkArray.sort((a, b) => b.jumlahTerjual - a.jumlahTerjual);
    
    let html = '<div class="laporan-card">';
    
    // Ambil 10 produk terlaris
    produkArray.slice(0, 10).forEach((produk, index) => {
        html += `
            <div class="laporan-item">
                <div>
                    <strong>${index + 1}. ${produk.nama}</strong>
                    <div style="font-size: 14px; color: #64748b;">
                        Terjual: ${produk.jumlahTerjual} unit
                    </div>
                </div>
                <div style="text-align: right;">
                    <div>${formatRupiah(produk.totalPenjualan)}</div>
                    <div style="font-size: 14px; color: #059669;">Untung: ${formatRupiah(produk.totalKeuntungan)}</div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    rekapProdukDiv.innerHTML = html;
}

// Backup data ke file
function backupData() {
    const data = {
        barang: barang,
        transaksi: transaksi,
        settings: settings,
        backupDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-toko-hp-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    alert('Backup berhasil! File telah diunduh.');
}

// Restore data dari file
function restoreData() {
    const fileInput = document.getElementById('fileBackup');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Pilih file backup terlebih dahulu!');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (!data.barang || !data.transaksi) {
                throw new Error('Format file backup tidak valid!');
            }
            
            const konfirmasi = confirm(`
                Restore data akan mengganti semua data saat ini!
                
                Data yang akan dimuat:
                - ${data.barang.length} barang/jasa
                - ${data.transaksi.length} transaksi
                
                Lanjutkan?
            `);
            
            if (konfirmasi) {
                barang = data.barang;
                transaksi = data.transaksi;
                settings = data.settings || {};
                
                localStorage.setItem('tokoHP_barang', JSON.stringify(barang));
                localStorage.setItem('tokoHP_transaksi', JSON.stringify(transaksi));
                localStorage.setItem('tokoHP_settings', JSON.stringify(settings));
                
                alert('Data berhasil dipulihkan!');
                location.reload();
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    };
    
    reader.readAsText(file);
}

// Reset semua data
function resetData() {
    const konfirmasi = confirm(`
        PERINGATAN: Tindakan ini akan menghapus SEMUA data!
        
        - ${barang.length} barang/jasa akan dihapus
        - ${transaksi.length} transaksi akan dihapus
        - Semua laporan akan hilang
        
        Tindakan ini TIDAK DAPAT DIBATALKAN!
        
        Yakin ingin reset data?
    `);
    
    if (konfirmasi) {
        localStorage.removeItem('tokoHP_barang');
        localStorage.removeItem('tokoHP_transaksi');
        localStorage.removeItem('tokoHP_settings');
        
        alert('Semua data telah dihapus! Halaman akan direfresh.');
        location.reload();
    }
}

// Ekspor data ke Excel (format CSV)
function eksporDataExcel() {
    if (transaksi.length === 0) {
        alert('Tidak ada data transaksi untuk diekspor!');
        return;
    }
    
    // Header CSV
    let csv = 'Tanggal,Nama Barang,Kategori,Jumlah,Harga Satuan,Total Harga,Modal Satuan,Total Modal,Keuntungan,Jenis Transaksi\n';
    
    // Data transaksi
    transaksi.forEach(t => {
        csv += `"${t.tanggal}","${t.namaBarang}","${t.kategori}",${t.jumlah},${t.hargaJualSatuan},${t.totalHarga},${t.hargaModalSatuan},${t.totalModal},${t.keuntungan},"${t.jenisTransaksi}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-toko-hp-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    alert('Data berhasil diekspor ke file CSV!');
}

// Cetak laporan
function cetakLaporan() {
    const tanggal = document.getElementById('pilihTanggal').value;
    const transaksiHariIni = transaksi.filter(t => t.tanggal === tanggal);
    
    if (transaksiHariIni.length === 0) {
        alert('Tidak ada data untuk dicetak!');
        return;
    }
    
    const totalPenjualan = transaksiHariIni.reduce((sum, t) => sum + t.totalHarga, 0);
    const totalKeuntungan = transaksiHariIni.reduce((sum, t) => sum + t.keuntungan, 0);
    
    let printContent = `
        <html>
        <head>
            <title>Laporan Harian Toko HP - ${tanggal}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { text-align: center; color: #333; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .total { font-weight: bold; margin-top: 20px; }
            </style>
        </head>
        <body>
            <h1>Laporan Harian Toko HP</h1>
            <h3>Tanggal: ${tanggal}</h3>
            
            <table>
                <tr>
                    <th>No</th>
                    <th>Nama Barang/Jasa</th>
                    <th>Kategori</th>
                    <th>Jumlah</th>
                    <th>Harga</th>
                    <th>Total</th>
                    <th>Keuntungan</th>
                </tr>
    `;
    
    transaksiHariIni.forEach((t, index) => {
        printContent += `
            <tr>
                <td>${index + 1}</td>
                <td>${t.namaBarang}</td>
                <td>${t.kategori}</td>
                <td>${t.jumlah}</td>
                <td>${formatRupiah(t.hargaJualSatuan)}</td>
                <td>${formatRupiah(t.totalHarga)}</td>
                <td>${formatRupiah(t.keuntungan)}</td>
            </tr>
        `;
    });
    
    printContent += `
            </table>
            <div class="total">
                <p>Total Transaksi: ${transaksiHariIni.length}</p>
                <p>Total Penjualan: ${formatRupiah(totalPenjualan)}</p>
                <p>Total Keuntungan: ${formatRupiah(totalKeuntungan)}</p>
            </div>
            <p style="margin-top: 30px; text-align: center; font-size: 12px;">
                Dicetak pada: ${new Date().toLocaleString('id-ID')}
            </p>
        </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// Simpan laporan sebagai PDF (menggunakan browser print)
function simpanLaporanPDF() {
    cetakLaporan(); // Untuk sekarang, sama dengan cetak, bisa pilih save as PDF di dialog print
}

// Get badge class berdasarkan kategori
function getBadgeClass(kategori) {
    const classMap = {
        'Voucher': 'badge-success',
        'Pulsa & Data': 'badge-warning',
        'Token': 'badge-secondary',
        'Pembayaran': 'badge-success',
        'Aksesoris': 'badge-warning',
        'Jasa Servis': 'badge-secondary',
        'E-Wallet': 'badge-success',
        'Lainnya': 'badge-warning',
        'Manual': 'badge-secondary'
    };
    
    return classMap[kategori] || 'badge-secondary';
}

// Tambah data contoh untuk pertama kali
function tambahDataContoh() {
    const contohBarang = [
        {
            id: 1,
            jenis: 'pulsa',
            nama: 'Telkomsel 10.000',
            kategori: 'Pulsa & Data',
            hargaModal: 9500,
            hargaJual: 10000,
            stok: 50,
            kode: 'TSEL10',
            createdAt: '2024-01-01'
        },
        {
            id: 2,
            jenis: 'voucher',
            nama: 'XL 10GB 30 hari',
            kategori: 'Voucher',
            hargaModal: 45000,
            hargaJual: 50000,
            stok: 20,
            kode: 'XL10GB',
            createdAt: '2024-01-01'
        },
        {
            id: 3,
            jenis: 'token',
            nama: 'Token Listrik 100.000',
            kategori: 'Token',
            hargaModal: 98000,
            hargaJual: 100000,
            stok: 30,
            kode: 'TL100',
            createdAt: '2024-01-01'
        },
        {
            id: 4,
            jenis: 'aksesoris',
            nama: 'Charger Type C Original',
            kategori: 'Aksesoris',
            hargaModal: 45000,
            hargaJual: 65000,
            stok: 15,
            kode: 'CHG-C',
            createdAt: '2024-01-01'
        },
        {
            id: 5,
            jenis: 'servis',
            nama: 'Servis Ganti LCD HP',
            kategori: 'Jasa Servis',
            hargaModal: 0,
            hargaJual: 150000,
            stok: 999,
            kode: 'SRV-LCD',
            createdAt: '2024-01-01'
        },
        {
            id: 6,
            jenis: 'ewallet',
            nama: 'Top Up Gopay 50.000',
            kategori: 'E-Wallet',
            hargaModal: 49500,
            hargaJual: 50000,
            stok: 999,
            kode: 'GOPAY50',
            createdAt: '2024-01-01'
        }
    ];
    
    const today = new Date().toISOString().split('T')[0];
    const contohTransaksi = [
        {
            id: 1001,
            tanggal: today,
            barangId: 1,
            namaBarang: 'Telkomsel 10.000',
            kategori: 'Pulsa & Data',
            jumlah: 3,
            hargaJualSatuan: 10000,
            hargaModalSatuan: 9500,
            totalHarga: 30000,
            totalModal: 28500,
            keuntungan: 1500,
            jenisTransaksi: 'tunai',
            createdAt: today + 'T09:30:00'
        },
        {
            id: 1002,
            tanggal: today,
            barangId: 4,
            namaBarang: 'Charger Type C Original',
            kategori: 'Aksesoris',
            jumlah: 1,
            hargaJualSatuan: 65000,
            hargaModalSatuan: 45000,
            totalHarga: 65000,
            totalModal: 45000,
            keuntungan: 20000,
            jenisTransaksi: 'transfer',
            createdAt: today + 'T11:15:00'
        },
        {
            id: 1003,
            tanggal: today,
            barangId: 3,
            namaBarang: 'Token Listrik 100.000',
            kategori: 'Token',
            jumlah: 2,
            hargaJualSatuan: 100000,
            hargaModalSatuan: 98000,
            totalHarga: 200000,
            totalModal: 196000,
            keuntungan: 4000,
            jenisTransaksi: 'tunai',
            createdAt: today + 'T14:45:00'
        }
    ];
    
    barang = contohBarang;
    transaksi = contohTransaksi;
    
    localStorage.setItem('tokoHP_barang', JSON.stringify(barang));
    localStorage.setItem('tokoHP_transaksi', JSON.stringify(transaksi));
    
    console.log('Data contoh telah ditambahkan untuk demo aplikasi.');
}
