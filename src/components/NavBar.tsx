import CitySearch from "./CitySearch"
import { Button } from "./ui/button"
import { ChevronDown, List, LogOut, Loader2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Link, useNavigate } from "react-router-dom"
import React, { Suspense } from "react"
import { useAuth } from "../contexts/AuthContext"

function NavBar() {
  const navigate = useNavigate()
  const { currentUser, logout, loading } = useAuth()

  const MovieSearch = React.lazy(() => import("./MovieSearch"))

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getUserInitials = () => {
  if (!currentUser) return 'U';
  return `${currentUser.nombre?.charAt(0) || ''}${currentUser.apellidos?.charAt(0) || ''}`.toUpperCase() || 'U';
};

const getUserName = () => {
  if (!currentUser) return 'Usuario';
  return `${currentUser.nombre} ${currentUser.apellidos}`.trim();
};

  return (
    <>
      <header>
        <div className="my-2 px-8 flex justify-between items-center w-full h-auto">
          {/* Logo */}
          <Link to="/">
            <img src="/logo.png" alt="logo" className="h-10 md:h-14" />
          </Link>

          {/* Buscador de películas */}
          <Suspense fallback={<Loader2 className="animate-spin h-5 w-5" />}>
            <MovieSearch />
          </Suspense>

          {/* Selector de ciudad */}
          <CitySearch />

          {/* Estado de sesión */}
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : currentUser ? (
            <div className="flex items-center">
              <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                {getUserInitials()}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger className="focus:outline-none self-end align-bottom">
                  <ChevronDown
                    size={24}
                    className="ml-1 hover:cursor-pointer"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <div className="px-2 py-1.5 text-sm border-b">
                    <div className="font-semibold">{getUserName()}</div>
                    <div className="text-gray-600">{currentUser.email}</div>
                  </div>
                  <DropdownMenuItem>
                    <Link
                      to="/bookings"
                      className="flex items-center w-full"
                    >
                      <List size={20} className="mr-2" />
                      <span>Historial de Reservas</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center cursor-pointer"
                  >
                    <LogOut className="mr-2" size={20} />
                    <span>Cerrar Sesión</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button
              className="rounded-xl px-4 py-3 bg-blue-600 hover:bg-blue-700"
              onClick={() => navigate("/login")}
            >
              Iniciar Sesión
            </Button>
          )}
        </div>
      </header>
      <hr />
    </>
  )
}

export default React.memo(NavBar)