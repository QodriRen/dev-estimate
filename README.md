# ⚡ DevEstimate — Project Estimator untuk Freelance Developer

Aplikasi desktop untuk membuat estimasi project yang profesional, lengkap dengan AI Assistant dan export PDF/Excel.

## ✨ Fitur

- **AI Assistant** — Generate breakdown modul + estimasi jam otomatis dari deskripsi project (powered by Claude API)
- **Edit Manual** — Tambah modul sendiri, edit jam & rate per modul, drag-drop untuk reorder
- **Export PDF** — Proposal profesional siap kirim ke klien
- **Export Excel** — Spreadsheet detail dengan semua modul
- **Multi-project** — Simpan banyak project, duplikasi, kelola dari sidebar
- **Auto-save** — Semua data tersimpan di localStorage secara otomatis
- **Dark UI** yang enak di mata

## 🚀 Quick Start

### Mode Browser (Development)

Cara tercepat untuk mencoba tanpa install Rust:

```bash
# 1. Install dependencies
npm install

# 2. Jalankan dalam mode browser
npm run dev

# Buka http://localhost:1420
```

### Mode Desktop (Tauri — Production)

```bash
# 1. Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env

# 2. Install Tauri CLI
npm install

# 3. Jalankan dalam mode desktop
npm run tauri:dev

# 4. Build installer untuk distribusi
npm run tauri:build
```

## ⚙️ Konfigurasi

### API Key Anthropic (untuk fitur AI)

1. Daftar di https://console.anthropic.com
2. Buat API Key baru
3. Buka Settings di app → paste API Key
4. Klik **Simpan Settings**

### Setup Profil Freelancer

Buka Settings → isi:
- Nama, email, telepon, website
- Rate per jam default
- PPN & diskon default
- Catatan default untuk semua proposal

## 📁 Struktur Project

```
devestimate/
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx          # Navigasi & daftar project
│   │   ├── WelcomeScreen.tsx    # Halaman awal
│   │   ├── ProjectForm/         # Form detail project & klien
│   │   ├── ModuleTable/         # Tabel estimasi dengan inline edit
│   │   ├── AIAssistant/         # Panel AI generate estimasi
│   │   ├── ExportPanel/         # Export PDF & Excel
│   │   └── Settings/            # Profil & API key
│   ├── store/
│   │   └── useStore.ts          # Zustand global state
│   ├── lib/
│   │   ├── aiService.ts         # Anthropic API integration
│   │   ├── pdfExport.ts         # jsPDF proposal generator
│   │   ├── excelExport.ts       # XLSX export
│   │   └── utils.ts             # Helpers
│   ├── types/
│   │   └── index.ts             # TypeScript types & constants
│   └── index.css                # Global styles (dark theme)
├── src-tauri/                   # Rust backend
│   ├── src/main.rs
│   └── tauri.conf.json
└── package.json
```

## 🛒 Monetisasi

Beberapa model bisnis yang bisa kamu terapkan:

### 1. One-time Purchase
- Basic: Rp 99.000 (tanpa AI)
- Pro: Rp 199.000 (dengan AI)
- Jual via Gumroad, Lemon Squeezy, atau Tokopedia

### 2. Freemium
- Gratis: 3 project, export watermark
- Pro Rp 29.000/bulan: unlimited project, no watermark

### 3. Lisensi Tim
- Per seat Rp 49.000/bulan
- Jual ke studio/agency kecil

## 🔧 Teknologi

- **Frontend**: React 18 + TypeScript + Vite
- **State**: Zustand + Immer (persist ke localStorage)
- **Desktop**: Tauri (Rust)
- **AI**: Anthropic Claude API
- **PDF**: jsPDF + autoTable
- **Excel**: SheetJS (xlsx)

## 📝 Lisensi

MIT — bebas dimodifikasi dan dijual.
