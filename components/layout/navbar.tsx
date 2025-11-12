"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Menu, X, Home, Compass, LogOut, User, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/context/auth-context"
import Link from "next/link"
import { usePathname } from "next/navigation"
import clsx from "clsx"
import { useToast } from "@/components/ui/enhanced-toast"
import { 
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const toast = useToast()
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <>
      {/* Desktop Navbar */}
      <motion.nav
        className={clsx(
          "fixed top-0 left-0 right-0 z-40 hidden md:block overflow-hidden",
          isScrolled ? "shadow-2xl" : "shadow-none"
        )}
        animate={{
          top: isScrolled ? 28 : 0,
          left: isScrolled ? 28 : 0,
          right: isScrolled ? 28 : 0,
          borderRadius: isScrolled ? "28px" : "0px",
        }}
        transition={{ duration: 0.3 }}
      >
        <motion.div
          className={clsx(
            "h-16 px-8 md:px-12 flex items-center justify-between border border-border backdrop-blur-md",
            isScrolled ? "bg-card rounded-full" : "bg-transparent rounded-none"
          )}
          animate={{
            backgroundColor: isScrolled ? "rgba(var(--card) / 0.95)" : "rgb(var(--background))",
          }}
        >
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-md">
              <span className="text-primary-foreground text-sm font-bold">K</span>
            </div>
            <span className="hidden sm:inline text-foreground">KosFinder</span>
          </Link>

          {/* Desktop Menu */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className={clsx(
                  "text-sm transition-colors duration-200",
                  pathname === "/" ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                )}
              >
                Home
              </Link>
              <Link
                href="/search"
                className={clsx(
                  "text-sm transition-colors duration-200",
                  pathname.startsWith("/search") ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                )}
              >
                Cari Kos
              </Link>
              {(user?.role === "OWNER") && (
                <div className="flex items-center gap-4">
                  <Link
                    href="/admin"
                    className={clsx(
                      "text-sm transition-colors duration-200",
                      pathname === "/admin" ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                    )}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/admin/reviews"
                    className={clsx(
                      "text-sm transition-colors duration-200",
                      pathname.startsWith("/admin/reviews") ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                    )}
                  >
                    Reviews
                  </Link>
                  <Link
                    href="/admin/applications"
                    className={clsx(
                      "text-sm transition-colors duration-200",
                      pathname.startsWith("/admin/applications") ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                    )}
                  >
                    Applications
                  </Link>
                  <Link
                    href="/admin/history"
                    className={clsx(
                      "text-sm transition-colors duration-200",
                      pathname.startsWith("/admin/history") ? "text-primary underline underline-offset-4" : "text-foreground hover:text-primary"
                    )}
                  >
                    History
                  </Link>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <UserMenu avatar={user.avatar} name={user.name} role={user.role} onLogout={logout} />
              </div>
            ) : (
              <Link href="/login">
                <Button size="sm">Login</Button>
              </Link>
            )}
          </div>
        </motion.div>
      </motion.nav>

      {/* Mobile Navbar */}
      <motion.nav
        className={clsx(
          "fixed top-0 left-0 right-0 z-40 md:hidden h-16 flex items-center justify-between backdrop-blur-md",
          isScrolled ? "px-5" : "px-4"
        )}
        animate={{
          top: isScrolled ? 16 : 0,
          left: isScrolled ? 12 : 0,
          right: isScrolled ? 12 : 0,
          borderRadius: isScrolled ? 24 : 0,
          backgroundColor: isScrolled ? "rgba(var(--card) / 0.92)" : "rgba(var(--background) / 1)",
          boxShadow: isScrolled ? "0 8px 24px -4px rgba(0,0,0,0.15)" : "0 0 0 0 rgba(0,0,0,0)"
        }}
        transition={{ duration: 0.3 }}
      >
        <Link href="/" className="flex items-center gap-2 font-bold">
          <div className="w-9 h-9 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-md">
            <span className="text-primary-foreground text-sm font-bold">K</span>
          </div>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden"
        >
          {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </Button>
      </motion.nav>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-0 left-0 right-0 z-30 bg-card rounded-t-3xl border-t border-border shadow-2xl md:hidden"
        >
          <div className="max-h-[80vh] overflow-y-auto">
            <div className="p-6 space-y-4">
              {/* Drawer indicator */}
              <div className="flex justify-center mb-4">
                <div className="w-12 h-1 bg-muted rounded-full" />
              </div>

              <Link
                href="/"
                className={clsx(
                  "flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition",
                  pathname === "/" && "bg-muted"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Home size={20} className="text-primary" />
                <span className="font-medium">Home</span>
              </Link>

              <Link
                href="/search"
                className={clsx(
                  "flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition",
                  pathname.startsWith("/search") && "bg-muted"
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Compass size={20} className="text-primary" />
                <span className="font-medium">Cari Kos</span>
              </Link>

              {(user?.role === "OWNER") && (
                <>
                  <Link
                    href="/admin"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LayoutDashboard size={20} className="text-primary" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                  {[['/admin/reviews','Reviews'],['/admin/applications','Applications'],['/admin/history','History']].map(([href,label]) => (
                    <Link
                      key={href}
                      href={href}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <LayoutDashboard size={20} className="text-primary" />
                      <span className="font-medium">{label}</span>
                    </Link>
                  ))}
                </>
              )}

              {user ? (
                <>
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User size={20} className="text-primary" />
                    <span className="font-medium">Profile</span>
                  </Link>
                  <Button
                    variant="outline"
                    className="w-full gap-2 bg-transparent"
                    onClick={() => setLogoutConfirmOpen(true)}
                  >
                    <LogOut size={16} />
                    Logout
                  </Button>
                  <AlertDialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
                    <AlertDialogContent motion="3d">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Konfirmasi Logout</AlertDialogTitle>
                        <AlertDialogDescription>
                          Apakah Anda yakin ingin keluar dari akun?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <div className="flex justify-end gap-2">
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            logout()
                            setIsMobileMenuOpen(false)
                            toast.success('Berhasil', 'Anda telah logout')
                          }}
                        >
                          Logout
                        </AlertDialogAction>
                      </div>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              ) : (
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full">
                  <Button className="w-full">Login</Button>
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </>
  )
}

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

function UserMenu({
  avatar,
  name,
  role,
  onLogout,
}: {
  avatar?: string
  name: string
  role: string
  onLogout: () => void
}) {
  const toast = useToast()
  const [open, setOpen] = useState(false)
  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-full border border-border p-0.5 hover:shadow focus:outline-none">
          <img
            src={avatar || "/placeholder.svg?height=36&width=36&query=avatar"}
            alt={name}
            className="w-9 h-9 rounded-full"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-2xl">
  <DropdownMenuLabel className="text-xs">{role === 'OWNER' ? 'Masuk sebagai Owner' : 'Masuk sebagai Society'}</DropdownMenuLabel>
        <DropdownMenuSeparator />
  <Link href={role === "OWNER" ? "/admin" : "/profile"}>
          <DropdownMenuItem>Profile</DropdownMenuItem>
        </Link>
  {(role === "OWNER") && (
          <>
            <Link href="/admin/reviews"><DropdownMenuItem>Reviews</DropdownMenuItem></Link>
            <Link href="/admin/applications"><DropdownMenuItem>Applications</DropdownMenuItem></Link>
            <Link href="/admin/history"><DropdownMenuItem>History</DropdownMenuItem></Link>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setOpen(true)}>Logout</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent motion="3d">
        <AlertDialogHeader>
          <AlertDialogTitle>Konfirmasi Logout</AlertDialogTitle>
          <AlertDialogDescription>
            Anda yakin ingin keluar? Semua sesi akan diakhiri.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex justify-end gap-2">
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              onLogout()
              toast.success('Berhasil', 'Anda telah logout')
            }}
          >
            Logout
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
    </>
  )
}
