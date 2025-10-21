import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Calendar, User, Tag, Eye, ArrowLeft } from 'lucide-react'
import { postsService } from '../services/api'
import toast from 'react-hot-toast'

export const SearchResults = () => {
  const [searchParams] = useSearchParams()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({})
  
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const author = searchParams.get('author') || ''
  const tags = searchParams.get('tags') || ''
  const page = searchParams.get('page') || '1'

  useEffect(() => {
    if (query || category || author || tags) {
      performSearch()
    } else {
      setLoading(false)
    }
  }, [query, category, author, tags, page])

  const performSearch = async () => {
    try {
      setLoading(true)
      const params = {
        q: query,
        category: category,
        author: author,
        tags: tags,
        page: page,
        limit: 10
      }
      
      // Limpiar parámetros vacíos
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key]
      })

      const response = await postsService.search(params)
      setResults(response.data.data.posts)
      setPagination(response.data.data.pagination)
    } catch (error) {
      console.error('Error en búsqueda:', error)
      toast.error('Error realizando búsqueda')
    } finally {
      setLoading(false)
    }
  }

  const getSearchSummary = () => {
    const parts = []
    if (query) parts.push(`"${query}"`)
    if (category) parts.push(`categoría: ${category}`)
    if (author) parts.push(`autor: ${author}`)
    if (tags) parts.push(`tags: ${tags}`)
    if (status) {
      const statusLabels = {
        'PUBLISHED': 'Publicado',
        'DRAFT': 'Borrador',
        'ARCHIVED': 'Archivado'
      }
      parts.push(`estado: ${statusLabels[status] || status}`)
    }
    return parts.join(', ')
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
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/posts"
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resultados de Búsqueda</h1>
          <p className="text-gray-600">
            {getSearchSummary() ? `Buscando: ${getSearchSummary()}` : 'No hay criterios de búsqueda'}
          </p>
        </div>
      </div>

      {/* Results Summary */}
      {pagination.total !== undefined && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Search className="h-5 w-5 text-blue-600 mr-2" />
            <span className="text-blue-800">
              {pagination.total === 0 
                ? 'No se encontraron resultados' 
                : `Se encontraron ${pagination.total} resultado${pagination.total !== 1 ? 's' : ''}`
              }
            </span>
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && results.length === 0 && (query || category || author || tags) && (
        <div className="text-center py-12">
          <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron resultados</h3>
          <p className="text-gray-600 mb-4">
            Intenta con otros términos de búsqueda o verifica la ortografía
          </p>
          <Link to="/posts" className="btn-primary">
            Ver todos los posts
          </Link>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-6">
          {results.map((post) => (
            <div key={post.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-start space-y-4 lg:space-y-0 lg:space-x-6">
                {/* Featured Image */}
                {post.featuredImage && (
                  <div className="lg:w-48 flex-shrink-0">
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="w-full h-32 lg:h-40 object-cover rounded-lg"
                    />
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <Link
                      to={`/posts/${post.id}`}
                      className="text-xl font-semibold text-gray-900 hover:text-primary-600 line-clamp-2"
                    >
                      {post.title}
                    </Link>
                    {post.isPinned && (
                      <div className="ml-2 flex-shrink-0">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Fijado
                        </span>
                      </div>
                    )}
                  </div>

                  {post.excerpt && (
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {post.excerpt}
                    </p>
                  )}

                  {/* Tags */}
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {post.author?.firstName} {post.author?.lastName}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {post.viewCount || 0} vistas
                    </div>
                    {post.category && (
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium`}
                            style={{ backgroundColor: `${post.category.color}20`, color: post.category.color }}>
                        {post.category.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center space-x-2">
              {pagination.page > 1 && (
                <Link
                  to={`/search?${new URLSearchParams({
                    ...Object.fromEntries(searchParams),
                    page: (pagination.page - 1).toString()
                  }).toString()}`}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Anterior
                </Link>
              )}
              
              <span className="px-3 py-2 text-sm text-gray-700">
                Página {pagination.page} de {pagination.pages}
              </span>
              
              {pagination.page < pagination.pages && (
                <Link
                  to={`/search?${new URLSearchParams({
                    ...Object.fromEntries(searchParams),
                    page: (pagination.page + 1).toString()
                  }).toString()}`}
                  className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Siguiente
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
