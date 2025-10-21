import { Bell, Search, User, LogOut, Menu, Filter, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { categoriesService, usersService } from '../services/api'

export const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearchFilters, setShowSearchFilters] = useState(false)
  const [searchFilters, setSearchFilters] = useState({
    category: '',
    author: '',
    tags: '',
    status: ''
  })
  const [categories, setCategories] = useState([])
  const [users, setUsers] = useState([])
  const dropdownRef = useRef(null)
  const searchRef = useRef(null)

  const handleLogout = () => {
    logout()
    setShowProfileMenu(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim() || Object.values(searchFilters).some(filter => filter.trim())) {
      const params = new URLSearchParams()
      
      if (searchQuery.trim()) params.append('q', searchQuery.trim())
      if (searchFilters.category) params.append('category', searchFilters.category)
      if (searchFilters.author) params.append('author', searchFilters.author)
      if (searchFilters.tags) params.append('tags', searchFilters.tags)
      if (searchFilters.status) params.append('status', searchFilters.status)
      
      navigate(`/search?${params.toString()}`)
      setSearchQuery('')
      setSearchFilters({ category: '', author: '', tags: '', status: '' })
      setShowSearchFilters(false)
    }
  }

  const clearFilters = () => {
    setSearchFilters({ category: '', author: '', tags: '', status: '' })
  }

  // Cargar categorías y usuarios para los filtros
  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const [categoriesRes, usersRes] = await Promise.all([
          categoriesService.getAll(),
          usersService.getAll()
        ])
        setCategories(categoriesRes.data.data.categories || [])
        setUsers(usersRes.data.data.users || [])
      } catch (error) {
        console.error('Error cargando datos de filtros:', error)
      }
    }
    
    loadFilterData()
  }, [])

  // Cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileMenu(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchFilters(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-3 lg:px-6 py-3 lg:py-4">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Search */}
        <div className="flex-1 max-w-lg mx-3 lg:mx-0 relative" ref={searchRef}>
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 lg:h-5 lg:w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar posts, categorías..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 lg:pl-10 pr-20 py-2 text-sm lg:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
              <button
                type="button"
                onClick={() => setShowSearchFilters(!showSearchFilters)}
                className={`p-1 rounded ${showSearchFilters ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
                title="Filtros de búsqueda"
              >
                <Filter className="h-4 w-4" />
              </button>
              {Object.values(searchFilters).some(filter => filter.trim()) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="p-1 rounded text-red-400 hover:text-red-600"
                  title="Limpiar filtros"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>

          {/* Search Filters Dropdown */}
          {showSearchFilters && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-4 z-50">
              <div className="px-4 pb-3 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-900">Filtros de Búsqueda</h3>
              </div>
              
              <div className="px-4 py-3 space-y-4">
                {/* Categoría */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Categoría</label>
                  <select
                    value={searchFilters.category}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Todas las categorías</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Autor */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Autor</label>
                  <select
                    value={searchFilters.author}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, author: e.target.value }))}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Todos los autores</option>
                    {users.map(user => (
                      <option key={user.id} value={`${user.firstName} ${user.lastName}`}>
                        {user.firstName} {user.lastName} (@{user.username})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Tags</label>
                  <input
                    type="text"
                    placeholder="phishing, malware, red team..."
                    value={searchFilters.tags}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, tags: e.target.value }))}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Separa múltiples tags con comas</p>
                </div>

                {/* Estado */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Estado</label>
                  <select
                    value={searchFilters.status}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Todos los estados</option>
                    <option value="PUBLISHED">Publicado</option>
                    <option value="DRAFT">Borrador</option>
                    <option value="ARCHIVED">Archivado</option>
                  </select>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-gray-200 flex justify-between">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Limpiar filtros
                </button>
                <button
                  type="button"
                  onClick={handleSearch}
                  className="px-4 py-2 bg-primary-600 text-white text-sm rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  Buscar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right side: Notifications and Profile */}
        <div className="flex items-center space-x-2 lg:space-x-4">
          {/* Notifications */}
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="h-5 w-5 lg:h-6 lg:w-6" />
          </button>

          {/* Profile Module */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 lg:space-x-3 p-1 lg:p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="h-7 w-7 lg:h-8 lg:w-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-xs lg:text-sm font-medium text-primary-700">
                  {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                </span>
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs lg:text-sm font-medium text-gray-900">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.role === 'ADMIN' ? 'Administrador' : 'Miembro'}
                </p>
              </div>
              <User className="h-3 w-3 lg:h-4 lg:w-4 text-gray-400" />
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute top-full right-0 mt-2 w-56 lg:w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                <div className="px-3 lg:px-4 py-3 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  <p className="text-xs text-gray-500">
                    {user?.role === 'ADMIN' ? 'Administrador' : 'Miembro'}
                  </p>
                </div>
                <div className="py-2">
                  <Link
                    to="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center px-3 lg:px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <User className="h-4 w-4 mr-3" />
                    Ver Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-3 lg:px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}