export interface KosListing {
  id: string
  name: string
  location: string
  description: string
  price: number
  image: string
  rating: number
  amenities: string[]
  photos?: string[]
  owner?: {
    name: string
    phone: string
    email: string
  }
  details?: {
    address: string
    size: string
    type: string
    facilities: string[]
  }
  gender?: 'male' | 'female' | 'mixed'
}

export const kosListings: KosListing[] = [
  {
    id: "1",
    name: "Kos Nyaman Pusat Kota",
    location: "Jl. Merdeka No. 123, Jakarta",
    description: "Kos modern dengan fasilitas lengkap, dekat dengan transportasi umum dan pusat kota.",
    price: 1500000,
    image: "/modern-apartment-bedroom.jpg",
    rating: 4.8,
    amenities: ["WiFi", "AC", "Dapur", "Parkir", "Keamanan 24jam"],
    gender: 'mixed',
    photos: ["/apartment-living-room.jpg", "/apartment-kitchen.jpg", "/apartment-bedroom.jpg"],
    owner: {
      name: "Budi Santoso",
      phone: "+62812345678",
      email: "budi@example.com",
    },
    details: {
      address: "Jl. Merdeka No. 123, Jakarta Pusat",
      size: "20 m²",
      type: "Kamar Tidur",
      facilities: [
        "WiFi Gratis",
        "AC",
        "Kamar Mandi Pribadi",
        "Dapur Bersama",
        "Parkir Motor",
        "Keamanan 24 Jam",
        "Area Tamu",
        "Jemuran",
      ],
    },
  },
  {
    id: "2",
    name: "Kos Mahasiswa Dekat Kampus",
    location: "Jl. Sudirman, Bandung",
    description: "Kos khusus mahasiswa dengan suasana nyaman dan harga terjangkau.",
    price: 800000,
    image: "/student-dormitory-room.jpg",
    rating: 4.5,
    amenities: ["WiFi", "Kamar Mandi", "Tempat Belajar", "Parkir"],
    gender: 'male',
    owner: {
      name: "Siti Nurhaliza",
      phone: "+62812345679",
      email: "siti@example.com",
    },
  },
  {
    id: "3",
    name: "Kos Eksklusif Premium",
    location: "Jl. Gatot Subroto, Jakarta",
    description: "Kos mewah dengan interior design modern, perfect untuk profesional.",
    price: 3500000,
    image: "/luxury-apartment-modern.jpg",
    rating: 4.9,
    amenities: ["WiFi", "AC Premium", "Mini Bar", "Parkir Valet", "Concierge"],
    gender: 'female',
    owner: {
      name: "Ahmad Wijaya",
      phone: "+62812345680",
      email: "ahmad@example.com",
    },
  },
  {
    id: "4",
    name: "Kos Keluarga Besar",
    location: "Jl. Ahmad Yani, Medan",
    description: "Kos dengan kamar besar cocok untuk keluarga kecil atau beberapa teman.",
    price: 2200000,
    image: "/family-apartment-spacious.jpg",
    rating: 4.6,
    amenities: ["WiFi", "AC", "Dapur Lengkap", "Ruang Keluarga", "Parkir"],
    gender: 'mixed',
    owner: {
      name: "Rini Handayani",
      phone: "+62812345681",
      email: "rini@example.com",
    },
  },
  {
    id: "5",
    name: "Kos Budget-Friendly",
    location: "Jl. Diponegoro, Yogyakarta",
    description: "Kos terjangkau tanpa mengorbankan kualitas dan kebersihan.",
    price: 600000,
    image: "/affordable-room-clean.jpg",
    rating: 4.3,
    amenities: ["WiFi", "Kamar Mandi", "Parkir Motor"],
    gender: 'male',
    owner: {
      name: "Dwi Priyono",
      phone: "+62812345682",
      email: "dwi@example.com",
    },
  },
  {
    id: "6",
    name: "Kos Urban Living",
    location: "Jl. Soeprapto, Surabaya",
    description: "Kos dengan konsep modern minimalis, cocok untuk urban lifestyle.",
    price: 1800000,
    image: "/minimalist-modern-room.jpg",
    rating: 4.7,
    amenities: ["WiFi", "AC", "Gym", "Co-working Space", "Parkir"],
    gender: 'female',
    owner: {
      name: "Hendra Setyawan",
      phone: "+62812345683",
      email: "hendra@example.com",
    },
  },
]
