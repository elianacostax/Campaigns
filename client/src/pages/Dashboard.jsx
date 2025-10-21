import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  FileText, 
  Users, 
  Tag, 
  TrendingUp, 
  Eye,
  Calendar,
  Pin,
  User,
  RefreshCw
} from 'lucide-react'
import { postsService, categoriesService, usersService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export const Dashboard = () => {
  const { user, isAdmin } = useAuth()
  const location = useLocation()
  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    totalCategories: 0,
    totalUsers: 0,
    recentPosts: [],
    popularPosts: []
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchStats = useCallback(async () => {
    try {
      console.log('Iniciando carga de estadísticas...')
      
      if (isAdmin()) {
        // Admin ve todas las estadísticas
        const [postsRes, categoriesRes, usersRes] = await Promise.all([
          postsService.getAll({ limit: 10 }),
          categoriesService.getAll(),
          usersService.getAll()
        ])

        console.log('Respuestas recibidas:', { postsRes, categoriesRes, usersRes })

        const posts = postsRes.data.data.posts
        const publishedPosts = posts.filter(post => post.status === 'PUBLISHED')

        setStats({
          totalPosts: postsRes.data.data.pagination.total,
          publishedPosts: publishedPosts.length,
          totalCategories: categoriesRes.data.data.pagination.total,
          totalUsers: usersRes.data.data.pagination.total,
          recentPosts: posts.slice(0, 5),
          popularPosts: posts
            .filter(post => post.status === 'PUBLISHED')
            .sort((a, b) => b.viewCount - a.viewCount)
            .slice(0, 5)
        })
      } else {
        // Miembro solo ve sus posts y posts publicados
        const [myPostsRes, allPostsRes] = await Promise.all([
          postsService.getAll({ author: user.id, limit: 10 }),
          postsService.getAll({ status: 'PUBLISHED', limit: 10 })
        ])

        const myPosts = myPostsRes.data.data.posts
        const allPosts = allPostsRes.data.data.posts
        const publishedPosts = myPosts.filter(post => post.status === 'PUBLISHED')

        setStats({
          totalPosts: myPostsRes.data.data.pagination.total,
          publishedPosts: publishedPosts.length,
          totalCategories: 0, // Los miembros no necesitan ver esto
          totalUsers: 0, // Los miembros no necesitan ver esto
          recentPosts: myPosts.slice(0, 5),
          popularPosts: allPosts
            .sort((a, b) => b.viewCount - a.viewCount)
            .slice(0, 5)
        })
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error)
      console.error('Error details:', error.response?.data)
    } finally {
      setLoading(false)
    }
  }, [user, isAdmin])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await fetchStats()
      // Sin mensaje de toast para evitar spam
    } catch (error) {
      toast.error('Error actualizando dashboard')
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  // Refrescar cuando se regrese al dashboard
  useEffect(() => {
    if (location.pathname === '/') {
      fetchStats()
    }
  }, [location.pathname, fetchStats])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const statCards = isAdmin() ? [
    {
      name: 'Total Posts',
      value: stats.totalPosts,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Posts Publicados',
      value: stats.publishedPosts,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'Categorías',
      value: stats.totalCategories,
      icon: Tag,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      name: 'Usuarios',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ] : [
    {
      name: 'Mis Posts',
      value: stats.totalPosts,
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Mis Posts Publicados',
      value: stats.publishedPosts,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
            {isAdmin() ? 'Dashboard' : 'Inicio'}
          </h1>
          <p className="text-sm lg:text-base text-gray-600">
            {isAdmin() 
              ? 'Resumen de tu blog de campañas de ciberseguridad' 
              : 'Gestiona tus posts y ve el contenido publicado'
            }
          </p>
        </div>
        <button 
          onClick={handleRefresh} 
          className="btn-secondary text-sm"
          disabled={loading || refreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{refreshing ? 'Actualizando...' : 'Refrescar'}</span>
          <span className="sm:hidden">{refreshing ? 'Actualizando...' : 'Refrescar'}</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Posts and Popular Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Recent Posts */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {isAdmin() ? 'Posts Recientes' : 'Mis Posts Recientes'}
            </h3>
            <Link to="/posts" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Ver todos
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentPosts.map((post) => (
              <div key={post.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <Link 
                    to={`/posts/${post.id}`}
                    className="text-sm font-medium text-gray-900 hover:text-primary-600"
                  >
                    {post.title}
                  </Link>
                  <div className="flex items-center space-x-2">
                    <span className={`badge ${
                      post.status === 'PUBLISHED' ? 'badge-success' : 
                      post.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {post.status === 'PUBLISHED' ? 'Publicado' : 
                       post.status === 'DRAFT' ? 'Borrador' : 'Archivado'}
                    </span>
                    {post.isPinned && (
                      <Pin className="h-3 w-3 text-yellow-500" />
                    )}
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  {new Date(post.createdAt).toLocaleDateString()}
                </div>
                {post.excerpt && (
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {post.excerpt}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Popular Posts */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {isAdmin() ? 'Posts Populares' : 'Posts Destacados'}
            </h3>
            <Link to="/posts" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              Ver todos
            </Link>
          </div>
          <div className="space-y-4">
            {stats.popularPosts.map((post) => (
              <div key={post.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start justify-between mb-2">
                  <Link 
                    to={`/posts/${post.id}`}
                    className="text-sm font-medium text-gray-900 hover:text-primary-600"
                  >
                    {post.title}
                  </Link>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Eye className="h-3 w-3" />
                    <span>{post.viewCount} vistas</span>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                </div>
                {post.excerpt && (
                  <div className="text-sm text-gray-600 line-clamp-2">
                    {post.excerpt}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h3>
        <div className={`grid grid-cols-1 ${isAdmin() ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
          <Link 
            to="/posts/create"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Crear Post</p>
              <p className="text-sm text-gray-600">Escribir nuevo artículo</p>
            </div>
          </Link>
          
          {isAdmin() && (
            <Link 
              to="/categories"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Tag className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <p className="font-medium text-gray-900">Gestionar Categorías</p>
                <p className="text-sm text-gray-600">Organizar contenido</p>
              </div>
            </Link>
          )}
          
          <Link 
            to="/posts"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calendar className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Ver Posts</p>
              <p className="text-sm text-gray-600">Revisar contenido</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}


