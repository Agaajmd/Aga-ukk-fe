# 🏠 KosFinder - Platform Pencarian Kos Modern

<div align="center">

![KosFinder Logo](https://img.shields.io/badge/KosFinder-🏠-blue?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16.0.0-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?style=for-the-badge&logo=tailwind-css)

**Platform pencarian dan manajemen kos terpercaya dengan UI modern, smooth animations, dan fully responsive**

[Demo](#demo) • [Fitur](#-fitur-utama) • [Instalasi](#-instalasi) • [Dokumentasi](#-dokumentasi)

</div>

---

## 📋 Daftar Isi

- [Tentang](#-tentang-kosfinder)
- [Fitur Utama](#-fitur-utama)
- [Tech Stack](#-tech-stack)
- [Instalasi](#-instalasi)
- [Konfigurasi](#-konfigurasi)
- [Penggunaan](#-penggunaan)
- [Struktur Project](#-struktur-project)
- [API Endpoints](#-api-endpoints)
- [UI/UX Design](#-uiux-design)
- [Testing](#-testing)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Tentang KosFinder

**KosFinder** adalah platform web modern untuk pencarian dan manajemen kos yang dibangun dengan teknologi terkini. Aplikasi ini menyediakan pengalaman pengguna yang smooth dan responsive dengan animasi yang halus, desain yang clean, dan fitur yang lengkap.

### 🎯 Tujuan Project

- Memudahkan pencari kos menemukan hunian ideal
- Menyediakan dashboard admin yang powerful untuk pemilik kos
- Memberikan pengalaman UI/UX yang modern dan menyenangkan
- Implementasi best practices dalam web development

---

## ✨ Fitur Utama

### 👤 Untuk Pengguna (User/Society)

#### 🔍 **Pencarian & Filter**
- Filter berdasarkan harga, gender, lokasi
- Pencarian real-time dengan instant results
- Filter fasilitas (WiFi, AC, Parkir, dll)
- Sortir by harga & rating

#### 🏠 **Detail Kos**
- Galeri foto dengan image slider
- Informasi lengkap (harga, fasilitas, lokasi)
- Google Maps integration
- Review & rating dari penghuni
- Booking system terintegrasi

#### 💾 **Fitur Personal**
- Save/bookmark kos favorit
- History pencarian & booking
- Profile management dengan avatar upload
- Review & rating kos yang pernah ditinggali

### 🔐 **Untuk Admin/Owner**

#### 📊 **Dashboard Admin**
- Statistics cards dengan hover animations
- Real-time data monitoring
- Smooth scroll progress bar
- Responsive layout

#### 🏢 **Manajemen Kos**
- CRUD operations untuk listings
- Upload multiple images
- Manage fasilitas per kos
- Set harga & ketersediaan kamar
- Status kos (active/inactive)

#### 🎨 **Manajemen Fasilitas**
- Tambah/edit/hapus fasilitas
- Icon mapping otomatis
- Kategori fasilitas
- Bulk operations

#### 📝 **Review Management**
- Lihat semua review
- Reply to reviews
- Moderate inappropriate content
- Export review data

#### 📸 **Image Management**
- Upload multiple images per kos
- Set thumbnail utama
- Hapus & reorder images
- Image optimization

---

## 🛠 Tech Stack

### **Frontend**
- **Framework:** Next.js 16.0.0 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4.0
- **UI Components:** shadcn/ui
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **State Management:** React Hooks & Context API

### **Backend Integration**
- RESTful API
- JWT Authentication
- Bearer Token Authorization
- Image Upload with Multer

### **Development Tools**
- ESLint
- Prettier
- TypeScript Strict Mode
- Git & GitHub

---

## 📦 Instalasi

### Prerequisites

Pastikan Anda sudah menginstall:
- Node.js >= 18.17.0
- npm >= 9.0.0 atau pnpm >= 8.0.0
- Backend API sudah running

### Step-by-Step Installation

#### 1. Clone Repository

```bash
git clone https://github.com/Agaajmd/ukk-be-Aga.git
cd kost-hunter
```

#### 2. Install Dependencies

```bash
# Using npm
npm install

# Using pnpm (recommended)
pnpm install
```

#### 3. Setup Environment Variables

Buat file `.env.local` di root project:

```env
# API Configuration
NEXT_PUBLIC_API_BASE=http://localhost:3000

# Optional: untuk production
# NEXT_PUBLIC_API_BASE=https://api.kosfinder.com
```

#### 4. Run Development Server

```bash
npm run dev
# atau
pnpm dev
```

Buka browser dan akses: **http://localhost:3001**

#### 5. Build for Production

```bash
npm run build
npm start
```

---

## ⚙️ Konfigurasi

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NEXT_PUBLIC_API_BASE` | Backend API URL | `http://localhost:3000` | ✅ Yes |

### Backend API Setup

Pastikan backend API memiliki endpoints berikut:

```
POST   /auth/register         - Register user
POST   /auth/login            - Login user
GET    /auth/me               - Get current user

GET    /kos                   - List all kos
GET    /kos/:id               - Get kos detail
POST   /kos                   - Create kos (OWNER)
PUT    /kos/:id               - Update kos (OWNER)
DELETE /kos/:id               - Delete kos (OWNER)

GET    /kos-facility/:kosId   - List facilities (Public)
POST   /kos-facility          - Add facility (OWNER)
PUT    /kos-facility/:id      - Update facility (OWNER)
DELETE /kos-facility/:id      - Delete facility (OWNER)

GET    /kos-image/:kosId      - List images
POST   /kos-image/:kosId      - Upload image (OWNER)
DELETE /kos-image/:id         - Delete image (OWNER)

GET    /review/:kosId         - List reviews
POST   /review/:kosId         - Add review (AUTH)
PUT    /review/:id/reply      - Reply review (OWNER)
```

---

## 🚀 Penggunaan

### Sebagai User

#### 1. **Register & Login**
```
1. Klik "Daftar" di navbar
2. Isi form registrasi (nama, email, password, phone)
3. Pilih role: "SOCIETY" untuk pencari kos
4. Login dengan credentials
```

#### 2. **Cari Kos**
```
1. Gunakan search bar di home
2. Atau klik "Cari Kos" → filter by harga/gender
3. Klik card kos untuk lihat detail
4. Save kos favorit dengan klik icon ❤️
```

#### 3. **Booking & Review**
```
1. Klik "Book Now" di detail kos
2. Isi form booking
3. Setelah menginap, beri review & rating
```

### Sebagai Owner

#### 1. **Register as Owner**
```
1. Register dengan role "OWNER"
2. Login ke dashboard admin
3. URL: /admin
```

#### 2. **Tambah Kos Listing**
```
1. Klik "Tambah Kos" di dashboard
2. Isi detail: nama, alamat, harga, gender, dll
3. Upload foto kos (minimal 1)
4. Tambahkan fasilitas
5. Publish listing
```

#### 3. **Manage Facilities**
```
1. Pilih kos dari dropdown
2. Klik "Tambah Fasilitas"
3. Input nama fasilitas (WiFi, AC, dll)
4. Edit/hapus fasilitas existing
```

#### 4. **Manage Reviews**
```
1. Lihat review di tab "Reviews"
2. Reply review customer
3. Moderate inappropriate content
```

---

## 📁 Struktur Project

```
kost-hunter/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth pages (login, register)
│   │   ├── login/
│   │   └── register/
│   ├── (user)/                   # User pages
│   │   ├── page.tsx              # Home
│   │   ├── search/               # Search & filter
│   │   ├── kos/[id]/             # Kos detail
│   │   ├── profile/              # User profile
│   │   └── history/              # Booking history
│   ├── admin/                    # Admin dashboard
│   │   ├── page.tsx              # Dashboard overview
│   │   ├── facilities/           # Facilities management
│   │   ├── reviews/              # Review management
│   │   └── profile/              # Admin profile
│   ├── globals.css               # Global styles
│   └── layout.tsx                # Root layout
├── components/                   # React components
│   ├── layout/
│   │   └── navbar.tsx            # Navigation bar
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ... (40+ components)
│   └── theme-provider.tsx        # Dark/Light theme
├── lib/                          # Utilities & helpers
│   ├── api/                      # API client
│   │   ├── auth.ts               # Auth API
│   │   ├── kos.ts                # Kos API
│   │   ├── review.ts             # Review API
│   │   └── types.ts              # TypeScript types
│   ├── context/
│   │   └── auth-context.tsx      # Auth context provider
│   ├── auth/
│   │   └── token.ts              # Token management
│   ├── hooks/
│   │   └── use-toast-notification.ts
│   └── utils.ts                  # Utility functions
├── public/                       # Static assets
│   └── images/
│       └── no-image.png          # Fallback image
├── styles/                       # Additional styles
├── .env.local                    # Environment variables
├── next.config.mjs               # Next.js config
├── tailwind.config.ts            # Tailwind config
├── tsconfig.json                 # TypeScript config
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login user |
| GET | `/auth/me` | Yes | Get current user |

### Kos Management

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/kos` | No | - | List all kos |
| GET | `/kos/:id` | No | - | Get kos detail |
| POST | `/kos` | Yes | OWNER | Create kos |
| PUT | `/kos/:id` | Yes | OWNER | Update kos |
| DELETE | `/kos/:id` | Yes | OWNER | Delete kos |

### Facilities

| Method | Endpoint | Auth | Role | Param :id | Description |
|--------|----------|------|------|-----------|-------------|
| GET | `/kos-facility/:id` | No | - | kosId | List facilities |
| POST | `/kos-facility` | Yes | OWNER | - | Add facility |
| PUT | `/kos-facility/:id` | Yes | OWNER | facilityId | Update facility |
| DELETE | `/kos-facility/:id` | Yes | OWNER | facilityId | Delete facility |

**Request Body Examples:**

```typescript
// POST /kos-facility
{
  "kosId": 1,
  "facility": "WiFi Gratis"
}

// PUT /kos-facility/:id
{
  "facility": "WiFi Super Cepat"
}
```

### Images

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/kos-image/:kosId` | No | List images |
| POST | `/kos-image/:kosId` | Yes (OWNER) | Upload image |
| DELETE | `/kos-image/:id` | Yes (OWNER) | Delete image |

### Reviews

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/review/:kosId` | No | List reviews |
| POST | `/review/:kosId` | Yes | Add review |
| PUT | `/review/:id/reply` | Yes (OWNER) | Reply review |

---

## 🎨 UI/UX Design

### Design System

#### **Color Palette**
- **Primary:** Blue (#3B82F6)
- **Secondary:** Purple (#8B5CF6)
- **Success:** Green (#10B981)
- **Danger:** Red (#EF4444)
- **Warning:** Yellow (#F59E0B)

#### **Typography**
- **Font Family:** Inter, system-ui, sans-serif
- **Heading:** Bold, 2xl-6xl
- **Body:** Regular, sm-base
- **Caption:** text-xs, muted-foreground

#### **Spacing**
- **Padding:** p-4, p-6, p-8
- **Margin:** m-2, m-4, m-6
- **Gap:** gap-2, gap-4, gap-6

### Animation Principles

#### 1. **Smooth Scroll Progress Bar**
```typescript
const { scrollYProgress } = useScroll()
const scaleX = useSpring(scrollYProgress, {
  stiffness: 100,
  damping: 30,
  restDelta: 0.001
})
```

#### 2. **Staggered Children Animation**
```typescript
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}
```

#### 3. **Hover Effects**
```tsx
<motion.div
  whileHover={{ scale: 1.05, y: -5 }}
  transition={{ type: "spring", stiffness: 300 }}
>
```

#### 4. **Glass Morphism**
```css
bg-white/90 backdrop-blur-sm
border border-border/50
shadow-lg
```

### Responsive Design

#### Breakpoints
- **Mobile:** < 640px (default)
- **Tablet:** >= 768px (md:)
- **Laptop:** >= 1024px (lg:)
- **Desktop:** >= 1280px (xl:)

#### Grid System
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
```

---

## 🧪 Testing

### Manual Testing Checklist

#### Authentication
- [ ] Register new user (SOCIETY & OWNER)
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Logout functionality
- [ ] Token persistence

#### User Flow
- [ ] Search kos with filters
- [ ] View kos detail
- [ ] Save/unsave kos
- [ ] Submit review
- [ ] Update profile
- [ ] Upload avatar

#### Admin Flow
- [ ] Create new kos listing
- [ ] Upload kos images
- [ ] Add/edit/delete facilities
- [ ] Reply to reviews
- [ ] Update kos status

#### Responsive Testing
- [ ] Mobile view (< 640px)
- [ ] Tablet view (768px)
- [ ] Desktop view (1280px+)
- [ ] Navigation menu responsive
- [ ] Cards responsive layout

#### Performance
- [ ] Page load < 3s
- [ ] Smooth animations (60fps)
- [ ] Image loading optimized
- [ ] No console errors

### Debug Tools

#### Browser Console Logs
```
[Home] Loading...
[Dashboard] Fetching facilities for kos: 1
[Auth] Token: exists
[API] Response status: 200
```

#### Test Scripts
```bash
# Test facilities API
./test-facilities-api.sh

# Debug facilities display
./debug-facilities.sh
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. **Gambar Tidak Muncul**

**Problem:** Gambar kos menampilkan broken image icon

**Solution:**
```typescript
// Check console logs
[Home] Image load error for kos 1: http://...

// Verify:
1. Backend running di http://localhost:3000
2. Image path correct
3. CORS enabled on backend
4. Image file exists in backend uploads/
```

#### 2. **Facilities Tidak Tampil**

**Problem:** Facilities added but not showing in list

**Solution:**
```typescript
// Check console logs
[Dashboard] Raw result: {...}
[Dashboard] Facilities count: 0

// Verify:
1. Response format dari backend
2. Field names: "facility" & "kosId" (bukan "name" & "kos_id")
3. Token valid
4. POST request success (status 201)
```

#### 3. **401 Unauthorized**

**Problem:** API returns 401 error

**Solution:**
```typescript
// Check:
1. Token exists: localStorage.getItem('auth_token')
2. Token not expired
3. User role correct (OWNER for admin endpoints)
4. Backend JWT validation
```

#### 4. **Animasi Tidak Smooth**

**Problem:** Laggy animations

**Solution:**
```typescript
// Optimize:
1. Use transform instead of position
2. Limit staggerChildren count
3. Use will-change: transform
4. Reduce animation complexity
5. Check browser performance
```

---

## 🎓 Best Practices

### Code Style

#### TypeScript
```typescript
// ✅ DO: Type everything
interface KosItem {
  id: number
  name: string
  price_per_month: number
}

// ❌ DON'T: Use any
const kos: any = {...}
```

#### React Hooks
```typescript
// ✅ DO: Memoize expensive calculations
const filteredKos = useMemo(() => {
  return kos.filter(k => k.price < maxPrice)
}, [kos, maxPrice])

// ❌ DON'T: Compute in render
const filteredKos = kos.filter(k => k.price < maxPrice)
```

#### API Calls
```typescript
// ✅ DO: Use try-catch and loading states
const [loading, setLoading] = useState(false)
try {
  setLoading(true)
  const response = await fetch(...)
  const data = await response.json()
} catch (error) {
  console.error(error)
  toast.error('Failed')
} finally {
  setLoading(false)
}
```

### Performance Tips

1. **Image Optimization**
   - Use Next.js Image component
   - Lazy load images below fold
   - Serve WebP format
   - Set proper dimensions

2. **Code Splitting**
   - Use dynamic imports
   - Route-based splitting (automatic in App Router)
   - Component-level splitting for heavy components

3. **Caching**
   - Cache API responses
   - Use SWR or React Query
   - Implement service workers

---

## 📚 Dokumentasi Tambahan

### Architecture Decisions

#### Why Next.js App Router?
- Server Components by default
- Improved performance
- Nested layouts
- Better SEO
- Streaming SSR

#### Why Framer Motion?
- Declarative animations
- Spring physics
- Gesture support
- Performance optimized
- TypeScript support

#### Why shadcn/ui?
- Accessible components
- Customizable
- Copy-paste friendly
- TypeScript native
- No runtime dependencies

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Development Workflow

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```
4. **Push to branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open Pull Request**

### Commit Convention

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Team

- **Developer:** Agaajmd
- **Repository:** [github.com/Agaajmd/ukk-be-Aga](https://github.com/Agaajmd/ukk-be-Aga)

---

## 📞 Support

Need help? Here's how to get support:

- 📧 **Email:** support@kosfinder.com
- 🐛 **Issues:** [GitHub Issues](https://github.com/Agaajmd/ukk-be-Aga/issues)
- 💬 **Discussions:** [GitHub Discussions](https://github.com/Agaajmd/ukk-be-Aga/discussions)

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React Framework
- [Tailwind CSS](https://tailwindcss.com/) - CSS Framework
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [Framer Motion](https://www.framer.com/motion/) - Animation Library
- [Lucide Icons](https://lucide.dev/) - Icon Library

---

<div align="center">

**Made with ❤️ by KosFinder Team**

⭐ Star this repo if you find it helpful!

[⬆ Back to Top](#-kosfinder---platform-pencarian-kos-modern)

</div>
