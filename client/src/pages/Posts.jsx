import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Plus, Edit, Trash2, Eye, Pin, Calendar, RefreshCw, FileText } from 'lucide-react'
import { postsService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export const Posts = () => {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [pagination, setPagination] = useState({})

  // Log del estado del componente - ELIMINADO para limpieza

  // Refrescar cuando se regrese de crear/editar un post
  useEffect(() => {
    if (location.pathname === '/posts') {
      // Si viene de crear/editar un post, refrescar automáticamente
      if (location.state?.refresh) {
        fetchPosts(1, true)
        // Limpiar el estado para evitar refrescos innecesarios
        window.history.replaceState({}, document.title)
      } else {
        fetchPosts(1, true) // Forzar refresh siempre
      }
    }
  }, [location.pathname, location.key, location.state])

  const fetchPosts = async (page = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      let response
      if (isAdmin()) {
        // Admin ve todos los posts
        response = await postsService.getAll({ page, limit: 10 })
      } else {
        // Miembro solo ve sus propios posts
        response = await postsService.getAll({ author: user.id, page, limit: 10 })
      }
      
      setPosts(response.data.data.posts)
      setPagination(response.data.data.pagination)
      
      // Sin mensaje de toast para evitar spam al entrar a la página
    } catch (error) {
      console.error('Error cargando posts:', error)
      console.error('Error details:', error.response?.data)
      toast.error(error.response?.data?.message || 'Error cargando posts')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    fetchPosts(1, true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este post?')) {
      try {
        await postsService.delete(id)
        toast.success('Post eliminado exitosamente')
        fetchPosts()
      } catch (error) {
        toast.error('Error eliminando post')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
            {isAdmin() ? 'Posts' : 'Mis Posts'}
          </h1>
          <p className="text-sm lg:text-base text-gray-600">
            {isAdmin() ? 'Gestiona todos los posts del blog' : 'Gestiona tus posts'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          <button 
            onClick={handleRefresh} 
            className="btn-secondary text-sm"
            disabled={loading || refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{refreshing ? 'Actualizando...' : 'Refrescar'}</span>
            <span className="sm:hidden">{refreshing ? 'Actualizando...' : 'Refrescar'}</span>
          </button>
          <Link to="/posts/create" className="btn-primary text-sm">
            <Plus className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Crear Post</span>
            <span className="sm:hidden">Crear</span>
          </Link>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-500 mb-4">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isAdmin() ? 'No hay posts disponibles' : 'No tienes posts creados'}
            </h3>
            <p className="text-gray-600 mb-6">
              {isAdmin() 
                ? 'Aún no se han creado posts en el blog.' 
                : 'Comienza creando tu primer post sobre campañas de ciberseguridad.'
              }
            </p>
            <Link to="/posts/create" className="btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Crear Primer Post
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Tabla (solo en desktop) */}
          <div className="hidden lg:block card p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">
                      Título
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                      Categoría
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                      Autor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {posts.map((post) => (
                    <tr key={post.id} className="h-20">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {post.featuredImage && (
                            <div className="flex-shrink-0 h-12 w-12 mr-4">
                              <img 
                                className="h-12 w-12 rounded-lg object-cover" 
                                src={post.featuredImage} 
                                alt={post.title}
                              />
                            </div>
                          )}
                          <div className="flex-1 min-w-0 max-w-md">
                            <div className="flex items-center">
                              {post.isPinned && (
                                <Pin className="h-4 w-4 text-yellow-500 mr-2 flex-shrink-0" />
                              )}
                              <Link 
                                to={`/posts/${post.id}`}
                                className="text-sm font-medium text-primary-600 hover:text-primary-900 truncate cursor-pointer"
                              >
                                {post.title}
                              </Link>
                            </div>
                            {post.excerpt && (
                              <div className="text-sm text-gray-500 mt-1 line-clamp-2 max-w-sm">
                                {post.excerpt.length > 80 
                                  ? `${post.excerpt.substring(0, 80)}...` 
                                  : post.excerpt}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`badge ${
                          post.status === 'PUBLISHED' ? 'badge-success' : 
                          post.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {post.status === 'PUBLISHED' ? 'Publicado' : 
                           post.status === 'DRAFT' ? 'Borrador' : 'Archivado'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {post.category?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {post.author?.firstName} {post.author?.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/posts/${post.id}`}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {(isAdmin() || user?.id === post.authorId) && (
                            <Link
                              to={`/posts/${post.id}/edit`}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                          )}
                          {(isAdmin() || user?.id === post.authorId) && (
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cards (móvil y tablet) */}
          <div className="lg:hidden space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="card p-4">
                <div className="flex items-start space-x-3">
                  {post.featuredImage && (
                    <div className="flex-shrink-0 h-16 w-16">
                      <img
                        className="h-16 w-16 rounded-lg object-cover"
                        src={post.featuredImage}
                        alt={post.title}
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <Link
                        to={`/posts/${post.id}`}
                        className="text-sm font-medium text-gray-900 hover:text-primary-600 line-clamp-2 pr-2"
                      >
                        {post.title}
                      </Link>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <span className={`badge text-xs ${
                          post.status === 'PUBLISHED' ? 'badge-success' :
                          post.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {post.status === 'PUBLISHED' ? 'Publicado' :
                           post.status === 'DRAFT' ? 'Borrador' : 'Archivado'}
                        </span>
                        {post.isPinned && <Pin className="h-3 w-3 text-yellow-500" />}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                    {post.excerpt && (
                      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                        {post.excerpt.length > 60 ? `${post.excerpt.substring(0, 60)}...` : post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center justify-end space-x-2">
                      <Link to={`/posts/${post.id}`} className="text-primary-600 hover:text-primary-900 p-2 rounded-full hover:bg-gray-100">
                        <Eye className="h-5 w-5" />
                      </Link>
                      {(isAdmin() || user?.id === post.authorId) && (
                        <Link to={`/posts/${post.id}/edit`} className="text-indigo-600 hover:text-indigo-900 p-2 rounded-full hover:bg-gray-100">
                          <Edit className="h-5 w-5" />
                        </Link>
                      )}
                      {(isAdmin() || user?.id === post.authorId) && (
                        <button onClick={() => handleDelete(post.id)} className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-gray-100">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
