# System Documentation

# Portal Kepemudaan Indonesia

Versi : 1.0
Tanggal : 2026-07-02
Status : Final Draft

---

# 1. Technology Stack

## Frontend

* Next.js 14 (App Router)
* React 18
* TypeScript
* Tailwind CSS
* Axios
* React Query (TanStack Query)
* React Hook Form + Zod
* NextAuth.js

## Backend

* Laravel 11
* PHP 8.2+
* REST API (JSON)
* Laravel Sanctum (Autentikasi)
* Laravel Queue (Background Jobs)

## Database

* MySQL 8.0

## Storage

* Cloudinary (Media)
* Local Storage (Fallback)

## Authentication

* Laravel Sanctum (Token-based)
* JWT sebagai alternatif

## Caching & Queue

* Redis
* Laravel Horizon (Queue monitoring)

---

# 2. Struktur Folder

```text
portal-kepemudaan/
│
├── frontend/                    # Next.js Application
│   ├── app/                     # App Router pages
│   │   ├── (public)/            # Public routes
│   │   │   ├── page.tsx         # Beranda
│   │   │   ├── articles/
│   │   │   ├── events/
│   │   │   ├── news/
│   │   │   ├── organizations/
│   │   │   ├── forums/
│   │   │   └── gallery/
│   │   ├── (auth)/              # Auth routes
│   │   │   ├── login/
│   │   │   └── register/
│   │   └── dashboard/           # Protected dashboard
│   ├── components/              # Reusable components
│   │   ├── ui/                  # Base UI components
│   │   ├── layout/              # Layout components
│   │   └── features/            # Feature components
│   ├── lib/                     # Utilities & config
│   ├── hooks/                   # Custom React hooks
│   ├── services/                # API service layer
│   ├── types/                   # TypeScript types
│   ├── public/                  # Static assets
│   └── styles/                  # Global styles
│
├── backend/                     # Laravel Application
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/     # API Controllers
│   │   │   ├── Middleware/      # Custom middleware
│   │   │   └── Requests/        # Form requests (validation)
│   │   ├── Models/              # Eloquent models
│   │   ├── Policies/            # Authorization policies
│   │   ├── Services/            # Business logic layer
│   │   └── Notifications/       # Notification classes
│   ├── routes/
│   │   └── api.php              # API routes
│   ├── config/                  # Configuration files
│   ├── database/
│   │   ├── migrations/          # Database migrations
│   │   ├── seeders/             # Database seeders
│   │   └── factories/           # Model factories
│   ├── storage/                 # File storage
│   ├── public/                  # Public directory
│   └── tests/                   # Automated tests
│
├── docs/                        # Dokumentasi tambahan
│   ├── api/                     # API documentation
│   ├── erd/                     # ERD diagrams
│   └── guides/                  # User & deployment guides
│
├── system-document.md           # Dokumen sistem ini
└── system-design.md             # Dokumen desain teknis
```

---

# 3. Database Entity

## Users

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| name | VARCHAR(255) | Nama lengkap |
| email | VARCHAR(255) | Email unik |
| password | VARCHAR(255) | Hash bcrypt |
| phone | VARCHAR(20) | Nomor HP |
| avatar | TEXT | URL foto profil |
| role | ENUM | admin, organization, youth |
| status | ENUM | active, inactive, banned |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Organizations

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| name | VARCHAR(255) | Nama organisasi |
| logo | TEXT | URL logo |
| description | TEXT | Deskripsi |
| address | TEXT | Alamat lengkap |
| contact | VARCHAR(100) | Email/HP kontak |
| verified | BOOLEAN | Status verifikasi admin |
| user_id | BIGINT UNSIGNED | FK → users |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Articles

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| title | VARCHAR(255) | Judul artikel |
| slug | VARCHAR(255) | URL-friendly title (UNIQUE) |
| content | LONGTEXT | Konten artikel |
| thumbnail | TEXT | URL gambar thumbnail |
| author_id | BIGINT UNSIGNED | FK → users |
| category_id | BIGINT UNSIGNED | FK → categories |
| status | ENUM | draft, published |
| published_at | TIMESTAMP | Waktu publikasi |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## News

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| title | VARCHAR(255) | Judul berita |
| content | LONGTEXT | Isi berita |
| image | TEXT | URL gambar |
| author_id | BIGINT UNSIGNED | FK → users |
| status | ENUM | draft, published |
| published_at | TIMESTAMP | |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Events

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| title | VARCHAR(255) | Judul kegiatan |
| description | TEXT | Deskripsi kegiatan |
| location | VARCHAR(255) | Lokasi |
| event_date | DATETIME | Tanggal & waktu |
| registration_deadline | DATETIME | Batas pendaftaran |
| quota | INT UNSIGNED | Kapasitas peserta |
| organizer_id | BIGINT UNSIGNED | FK → organizations |
| status | ENUM | draft, open, closed, done |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Event Registrations

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| event_id | BIGINT UNSIGNED | FK → events |
| user_id | BIGINT UNSIGNED | FK → users |
| attendance_status | ENUM | registered, attended, absent |
| registered_at | TIMESTAMP | Waktu pendaftaran |
| updated_at | TIMESTAMP | |

---

## Galleries

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| title | VARCHAR(255) | Judul foto |
| image | TEXT | URL gambar |
| category | VARCHAR(100) | Kategori galeri |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Forums

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| title | VARCHAR(255) | Judul topik |
| content | TEXT | Isi topik |
| user_id | BIGINT UNSIGNED | FK → users |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Forum Comments

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| forum_id | BIGINT UNSIGNED | FK → forums |
| user_id | BIGINT UNSIGNED | FK → users |
| comment | TEXT | Isi komentar |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

## Notifications

| Field | Type | Keterangan |
|---|---|---|
| id | BIGINT UNSIGNED | Primary Key |
| user_id | BIGINT UNSIGNED | FK → users |
| title | VARCHAR(255) | Judul notifikasi |
| message | TEXT | Pesan notifikasi |
| is_read | BOOLEAN | Status baca |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

---

# 4. REST API

## Authentication

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| POST | /api/register | Daftar akun baru | ✗ |
| POST | /api/login | Login pengguna | ✗ |
| POST | /api/logout | Logout | ✓ |
| GET | /api/profile | Profil pengguna login | ✓ |
| PUT | /api/profile | Update profil | ✓ |

---

## Articles

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/articles | Daftar artikel | ✗ |
| GET | /api/articles/{id} | Detail artikel | ✗ |
| POST | /api/articles | Buat artikel baru | ✓ |
| PUT | /api/articles/{id} | Update artikel | ✓ |
| DELETE | /api/articles/{id} | Hapus artikel | ✓ |

---

## News

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/news | Daftar berita | ✗ |
| GET | /api/news/{id} | Detail berita | ✗ |
| POST | /api/news | Buat berita | ✓ |
| PUT | /api/news/{id} | Update berita | ✓ |
| DELETE | /api/news/{id} | Hapus berita | ✓ |

---

## Events

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/events | Daftar kegiatan | ✗ |
| GET | /api/events/{id} | Detail kegiatan | ✗ |
| POST | /api/events | Buat kegiatan | ✓ |
| POST | /api/events/{id}/register | Daftar ke kegiatan | ✓ |
| PUT | /api/events/{id} | Update kegiatan | ✓ |
| DELETE | /api/events/{id} | Hapus kegiatan | ✓ |
| GET | /api/events/{id}/registrations | Daftar peserta | ✓ |

---

## Organizations

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/organizations | Daftar organisasi | ✗ |
| GET | /api/organizations/{id} | Detail organisasi | ✗ |
| POST | /api/organizations | Daftar organisasi | ✓ |
| PUT | /api/organizations/{id} | Update profil | ✓ |
| DELETE | /api/organizations/{id} | Hapus organisasi | ✓ |

---

## Forums

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/forums | Daftar topik | ✗ |
| GET | /api/forums/{id} | Detail topik | ✗ |
| POST | /api/forums | Buat topik baru | ✓ |
| POST | /api/forums/{id}/comments | Tambah komentar | ✓ |
| DELETE | /api/forums/{id} | Hapus topik | ✓ |

---

## Galleries

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/galleries | Daftar galeri | ✗ |
| POST | /api/galleries | Upload foto | ✓ |
| DELETE | /api/galleries/{id} | Hapus foto | ✓ |

---

## Notifications

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| GET | /api/notifications | Daftar notifikasi | ✓ |
| PUT | /api/notifications/{id}/read | Tandai dibaca | ✓ |
| DELETE | /api/notifications/{id} | Hapus notifikasi | ✓ |

---

# 5. Business Rules

* Pengguna wajib memiliki akun untuk mendaftar kegiatan.
* Organisasi harus diverifikasi admin sebelum dapat mempublikasikan kegiatan.
* Setiap kegiatan memiliki batas kuota peserta; pendaftaran ditutup otomatis saat penuh.
* Artikel dan berita harus melalui proses publikasi (status `published`).
* Admin memiliki hak akses penuh terhadap seluruh modul.
* Sistem mencatat seluruh aktivitas penting sebagai log audit.
* Pengguna yang statusnya `banned` tidak dapat login.
* Satu pengguna hanya dapat mendaftar sekali per event.
* Organisasi yang belum terverifikasi tidak dapat membuat event publik.

---

# 6. Deployment

## Frontend

* Platform: **Vercel**
* CI/CD: GitHub Actions → auto-deploy ke Vercel

## Backend

* Platform: **VPS** (Ubuntu 22.04) atau **Docker**
* Web Server: Nginx + PHP-FPM
* CI/CD: GitHub Actions → deploy ke VPS via SSH

## Database

* Engine: **MySQL 8.0**
* Backup: Harian otomatis ke S3/Cloudinary

## Storage

* Media files: **Cloudinary**
* Env configs: `.env` per environment

---

# 7. Monitoring

* **Error Logging** — Laravel Log + Sentry
* **Activity Log** — Spatie Activity Log (Laravel)
* **Backup Database Harian** — Automated cron job
* **Monitoring Performa Server** — UptimeRobot / Grafana
* **Audit Log Pengguna** — Tabel `activity_logs` khusus

---

# 8. Testing

| Jenis Testing | Tools | Cakupan |
|---|---|---|
| Unit Testing | PHPUnit / Pest | Models, Services |
| Integration Testing | PHPUnit | API Endpoints |
| API Testing | Postman / Insomnia | Semua endpoint REST |
| E2E Testing | Playwright | Alur utama frontend |
| User Acceptance Testing (UAT) | Manual | Tim QA + Stakeholder |
| Security Testing | OWASP ZAP | Kerentanan keamanan |

---

# 9. Version Control

## Tools

* Git
* GitHub

## Branch Strategy

| Branch | Fungsi |
|---|---|
| `main` | Production-ready code |
| `develop` | Integration branch |
| `feature/*` | Fitur baru |
| `release/*` | Persiapan rilis |
| `hotfix/*` | Perbaikan urgent di production |

## Commit Convention

Format: `type(scope): message`

Contoh:
* `feat(auth): add login with Google`
* `fix(events): correct quota decrement logic`
* `docs(api): update article endpoints`

---

# 10. Dokumentasi Pendukung

* Software Requirement Specification (SRS)
* Entity Relationship Diagram (ERD)
* Use Case Diagram
* Activity Diagram
* Sequence Diagram
* API Documentation (OpenAPI/Swagger) — `api.portal-kepemudaan.id/docs`
* Deployment Guide
* User Manual
* System Design Document (`system-design.md`)
