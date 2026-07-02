# System Design Document

# Portal Kepemudaan Indonesia

Versi : 1.0
Tanggal : 2026-07-02
Status : Draft

---

# 1. Gambaran Umum Arsitektur

Portal Kepemudaan Indonesia menggunakan arsitektur **Decoupled / Headless** dengan pemisahan antara frontend dan backend yang berjalan secara independen.

```
┌────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │          Next.js (SSR / SSG / ISR)               │  │
│  │       React + TypeScript + Tailwind CSS          │  │
│  └──────────────────┬───────────────────────────────┘  │
└─────────────────────│──────────────────────────────────┘
                      │ HTTPS / REST API
┌─────────────────────▼──────────────────────────────────┐
│                    API LAYER                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │         Laravel (PHP 8+) REST API                │  │
│  │    Sanctum Auth | Middleware | Controllers       │  │
│  └──────────────────┬───────────────────────────────┘  │
└─────────────────────│──────────────────────────────────┘
                      │
┌─────────────────────▼──────────────────────────────────┐
│                   DATA LAYER                           │
│  ┌─────────────────┐  ┌──────────────────────────────┐ │
│  │   MySQL DB      │  │   Cloudinary / Storage       │ │
│  │  (Entities)     │  │   (Media Files)              │ │
│  └─────────────────┘  └──────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

---

# 2. Komponen Sistem

## 2.1 Frontend (Next.js)

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Routing | Next.js App Router | Navigasi antar halaman |
| State Management | React Query + Zustand | Caching & global state |
| HTTP Client | Axios | Komunikasi REST API |
| Styling | Tailwind CSS | Utility-first CSS framework |
| Auth | NextAuth.js / Cookie-based | Session management |
| Forms | React Hook Form + Zod | Validasi form |

## 2.2 Backend (Laravel)

| Komponen | Teknologi | Fungsi |
|---|---|---|
| Framework | Laravel 11 | MVC PHP framework |
| Authentication | Laravel Sanctum | Token-based auth |
| Authorization | Laravel Policy/Gate | Role-based access |
| ORM | Eloquent | Database abstraction |
| Queue | Laravel Queue | Background jobs |
| Cache | Redis / File Cache | Response caching |
| Storage | Laravel Storage + Cloudinary | File management |

## 2.3 Database (MySQL)

| Komponen | Detail |
|---|---|
| Engine | InnoDB |
| Charset | utf8mb4 |
| Collation | utf8mb4_unicode_ci |
| Backup | Daily automated backup |

---

# 3. Entity Relationship Diagram (ERD)

```
users
 ├── id (PK)
 ├── name
 ├── email (UNIQUE)
 ├── password
 ├── phone
 ├── avatar
 ├── role ENUM(admin, youth, organization)
 ├── status ENUM(active, inactive, banned)
 ├── created_at
 └── updated_at
      │
      ├──────────────────────────────────────────┐
      │                                          │
      ▼                                          ▼
organizations                              articles
 ├── id (PK)                                ├── id (PK)
 ├── name                                   ├── title
 ├── logo                                   ├── slug (UNIQUE)
 ├── description                            ├── content (TEXT)
 ├── address                                ├── thumbnail
 ├── contact                                ├── author_id (FK → users)
 ├── verified (BOOLEAN)                     ├── category_id (FK → categories)
 ├── user_id (FK → users)                   ├── status ENUM(draft, published)
 ├── created_at                             ├── published_at
 └── updated_at                             ├── created_at
      │                                     └── updated_at
      │
      ▼
events
 ├── id (PK)
 ├── title
 ├── description
 ├── location
 ├── event_date
 ├── registration_deadline
 ├── quota (INT)
 ├── organizer_id (FK → organizations)
 ├── status ENUM(draft, open, closed, done)
 ├── created_at
 └── updated_at
      │
      ▼
event_registrations
 ├── id (PK)
 ├── event_id (FK → events)
 ├── user_id (FK → users)
 ├── attendance_status ENUM(registered, attended, absent)
 ├── registered_at
 └── updated_at

forums
 ├── id (PK)
 ├── title
 ├── content
 ├── user_id (FK → users)
 ├── created_at
 └── updated_at
      │
      ▼
forum_comments
 ├── id (PK)
 ├── forum_id (FK → forums)
 ├── user_id (FK → users)
 ├── comment
 ├── created_at
 └── updated_at

galleries
 ├── id (PK)
 ├── title
 ├── image (URL)
 ├── category
 ├── created_at
 └── updated_at

notifications
 ├── id (PK)
 ├── user_id (FK → users)
 ├── title
 ├── message
 ├── is_read (BOOLEAN)
 ├── created_at
 └── updated_at
```

---

# 4. Desain API

## 4.1 Konvensi API

- Base URL: `https://api.portal-kepemudaan.id/api`
- Format Response: JSON
- Autentikasi: Bearer Token (Sanctum)
- Versi: v1

## 4.2 Response Format

```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": { ... },
  "meta": {
    "page": 1,
    "per_page": 15,
    "total": 100
  }
}
```

## 4.3 Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["The email field is required."]
  }
}
```

## 4.4 HTTP Status Codes

| Code | Makna |
|---|---|
| 200 | OK — Request berhasil |
| 201 | Created — Data berhasil dibuat |
| 400 | Bad Request — Permintaan tidak valid |
| 401 | Unauthorized — Belum autentikasi |
| 403 | Forbidden — Tidak memiliki akses |
| 404 | Not Found — Data tidak ditemukan |
| 422 | Unprocessable Entity — Validasi gagal |
| 500 | Internal Server Error |

---

# 5. Alur Autentikasi

```
User                  Frontend              Backend (API)
 │                        │                      │
 │── Input kredensial ───▶│                      │
 │                        │── POST /api/login ──▶│
 │                        │                      │── Validasi kredensial
 │                        │                      │── Generate Sanctum Token
 │                        │◀── Token + User ─────│
 │                        │── Simpan di Cookie ──│
 │◀── Redirect ke Home ───│                      │
 │                        │                      │
 │── Request resource ────▶│                     │
 │                        │── GET /api/... ──────▶│
 │                        │   + Authorization:   │
 │                        │     Bearer {token}   │
 │                        │                      │── Validasi Token
 │                        │◀── Data Response ────│
 │◀── Render halaman ─────│                      │
```

---

# 6. Desain UI/UX

## 6.1 Design System

| Token | Nilai |
|---|---|
| Primary Color | `#1D4ED8` (Blue-700) |
| Secondary Color | `#10B981` (Emerald-500) |
| Accent Color | `#F59E0B` (Amber-500) |
| Background | `#F9FAFB` (Gray-50) |
| Text Primary | `#111827` (Gray-900) |
| Text Secondary | `#6B7280` (Gray-500) |
| Font Heading | Inter, sans-serif |
| Font Body | Inter, sans-serif |
| Border Radius | 8px |
| Shadow | `0 4px 6px -1px rgba(0,0,0,0.1)` |

## 6.2 Layout Utama

```
┌────────────────────────────────────────────────────────────┐
│  NAVBAR: Logo | Menu (Beranda, Artikel, Event, Komunitas)  │
│           [Login] [Daftar]                                 │
├────────────────────────────────────────────────────────────┤
│                                                            │
│   HERO SECTION                                             │
│   ┌──────────────────────────────────────────────────┐     │
│   │  Judul Besar + Tagline + CTA Button              │     │
│   └──────────────────────────────────────────────────┘     │
│                                                            │
│   FEATURED EVENTS (Card Grid 3 kolom)                      │
│   ┌────────┐  ┌────────┐  ┌────────┐                       │
│   │ Event 1│  │ Event 2│  │ Event 3│                       │
│   └────────┘  └────────┘  └────────┘                       │
│                                                            │
│   LATEST NEWS (List / Card)                                │
│   ORGANIZATIONS (Carousel)                                 │
│   GALLERY PREVIEW                                          │
│                                                            │
├────────────────────────────────────────────────────────────┤
│  FOOTER: Links | Sosmed | Copyright                        │
└────────────────────────────────────────────────────────────┘
```

## 6.3 Halaman Utama

| Halaman | Route | Deskripsi |
|---|---|---|
| Beranda | `/` | Landing page utama |
| Artikel | `/articles` | Daftar artikel |
| Detail Artikel | `/articles/{slug}` | Konten artikel |
| Berita | `/news` | Daftar berita |
| Event | `/events` | Daftar kegiatan |
| Detail Event | `/events/{id}` | Detail & registrasi |
| Komunitas | `/organizations` | Daftar organisasi |
| Forum | `/forums` | Diskusi komunitas |
| Galeri | `/gallery` | Galeri foto/video |
| Login | `/login` | Halaman login |
| Register | `/register` | Halaman pendaftaran |
| Dashboard | `/dashboard` | Panel pengguna/admin |

---

# 7. Infrastruktur & Deployment

## 7.1 Topologi

```
Internet
    │
    ▼
[Cloudflare CDN / DNS]
    │
    ├── portal-kepemudaan.id ──────▶ [Vercel] (Next.js Frontend)
    │
    └── api.portal-kepemudaan.id ──▶ [VPS / Docker]
                                          │
                                     [Laravel API]
                                          │
                                     [MySQL Server]
```

## 7.2 Environment

| Environment | Frontend URL | API URL |
|---|---|---|
| Development | `localhost:3000` | `localhost:8000` |
| Staging | `staging.portal-kepemudaan.id` | `api-staging.portal-kepemudaan.id` |
| Production | `portal-kepemudaan.id` | `api.portal-kepemudaan.id` |

## 7.3 Docker Compose (Backend)

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=db
      - DB_DATABASE=portal_kepemudaan
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: portal_kepemudaan
      MYSQL_ROOT_PASSWORD: secret
    volumes:
      - dbdata:/var/lib/mysql

volumes:
  dbdata:
```

---

# 8. Keamanan

## 8.1 Strategi Keamanan

| Ancaman | Mitigasi |
|---|---|
| SQL Injection | Eloquent ORM + Prepared Statements |
| XSS | Output escaping di Blade/React |
| CSRF | Laravel CSRF Token + SameSite Cookie |
| Auth Bypass | Laravel Sanctum + Middleware |
| Rate Limiting | Laravel Throttle Middleware |
| Sensitive Data | HTTPS, bcrypt password hashing |
| File Upload | Validasi MIME type + ukuran |

## 8.2 Role & Permission

| Role | Akses |
|---|---|
| `admin` | Akses penuh semua modul |
| `organization` | Kelola event & profil organisasi |
| `youth` | Baca, daftar event, post forum |
| `guest` | Baca konten publik saja |

---

# 9. Performa & Skalabilitas

## 9.1 Strategi Cache

| Layer | Strategi |
|---|---|
| Frontend | Next.js ISR (Incremental Static Regeneration) |
| API | Redis cache untuk response populer |
| Database | Query indexing + eager loading |
| CDN | Cloudflare untuk static assets |

## 9.2 Indexing Database

```sql
-- Indeks kritis untuk performa
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_published ON articles(published_at, status);
CREATE INDEX idx_events_date ON events(event_date, status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
```

---

# 10. Diagram Sequence — Registrasi Event

```
Youth User    Frontend     API Backend     Database
    │             │              │              │
    │ Buka event  │              │              │
    │────────────▶│              │              │
    │             │ GET /events/{id}            │
    │             │─────────────▶│              │
    │             │              │── SELECT ───▶│
    │             │              │◀── Data ─────│
    │             │◀── Event data│              │
    │◀── Tampil ──│              │              │
    │             │              │              │
    │ Klik Daftar │              │              │
    │────────────▶│              │              │
    │             │ POST /events/register       │
    │             │─────────────▶│              │
    │             │              │── Cek quota ▶│
    │             │              │── INSERT ────▶│
    │             │              │── Notif Queue│
    │             │◀── 201 OK ───│              │
    │◀── Sukses ──│              │              │
```

---

# 11. Rencana Pengembangan (Roadmap)

## Phase 1 — MVP (Bulan 1-2)
- Setup project (Laravel + Next.js)
- Autentikasi & manajemen user
- Modul Artikel & Berita
- Modul Event (CRUD + Registrasi)

## Phase 2 — Core Features (Bulan 3-4)
- Modul Organisasi
- Modul Forum & Diskusi
- Galeri foto/video
- Dashboard Admin

## Phase 3 — Enhancement (Bulan 5-6)
- Notifikasi real-time (WebSocket)
- Pencarian & filter lanjutan
- Laporan & Analytics
- Mobile responsiveness optimization

## Phase 4 — Launch (Bulan 7)
- Security audit
- Performance testing
- Deployment ke production
- User training & dokumentasi
