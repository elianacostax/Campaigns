import { NavLink } from 'react-router-dom'
import { 
  Home, 
  FileText, 
  Plus, 
  Tag, 
  Users, 
  Shield,
  X
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export const Sidebar = ({ onClose }) => {
  const { isAdmin } = useAuth()

  const navigation = [
    { name: isAdmin() ? 'Dashboard' : 'Inicio', href: '/', icon: Home },
    { name: 'Posts', href: '/posts', icon: FileText },
    { name: 'Crear Post', href: '/posts/create', icon: Plus },
    ...(isAdmin() ? [{ name: 'Categorías', href: '/categories', icon: Tag }] : []),
    ...(isAdmin() ? [{ name: 'Usuarios', href: '/users', icon: Users }] : []),
    ...(isAdmin() ? [{ name: 'Prueba API', href: '/test', icon: Shield }] : []),
  ]

  return (
    <div className="w-full bg-white flex flex-col h-full">
      {/* Logo y botón cerrar */}
      <div className="p-4 lg:p-6 border-b border-gray-200 flex items-center justify-between">
        <NavLink 
          to="/" 
          onClick={onClose}
          className="flex items-center hover:opacity-80 transition-opacity"
        >
          <Shield className="h-6 w-6 lg:h-8 lg:w-8 text-primary-600" />
          <span className="ml-2 text-lg lg:text-xl font-bold text-gray-900">
            Campaigns Blog
          </span>
        </NavLink>
        <button
          onClick={onClose}
          className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 lg:p-4 space-y-1 lg:space-y-2">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 lg:py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <item.icon className="h-4 w-4 lg:h-5 lg:w-5 mr-3" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* User info and logout */}
      <div className="p-3 lg:p-4 border-t border-gray-200">
        <div className="text-center text-xs lg:text-sm text-gray-500">
          <p>Campaigns Blog</p>
          <p className="text-xs">Sistema de Gestión</p>
        </div>
      </div>
    </div>
  )
}
