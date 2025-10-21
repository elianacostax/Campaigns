import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Edit, Trash2, Pin, Calendar, Eye, User } from 'lucide-react'
import { postsService } from '../services/api'
import toast from 'react-hot-toast'

export const PostView = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPost = async () => {
      try {
        const response = await postsService.getById(id)
        setPost(response.data.data.post)
        
        // Registrar vista solo si no se ha visto en esta sesión
        const viewedPosts = JSON.parse(localStorage.getItem('viewedPosts') || '[]')
        if (!viewedPosts.includes(id)) {
          try {
            await postsService.registerView(id)
            viewedPosts.push(id)
            localStorage.setItem('viewedPosts', JSON.stringify(viewedPosts))
          } catch (viewError) {
            console.error('Error registrando vista:', viewError)
          }
        }
      } catch (error) {
        console.error('Error cargando post:', error)
        toast.error('Error cargando post')
        navigate('/posts')
      } finally {
        setLoading(false)
      }
    }

    loadPost()
  }, [id, navigate])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Post no encontrado</h1>
        <button onClick={() => navigate('/posts')} className="btn-primary mt-4">
          Volver a Posts
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/posts')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver a Posts
        </button>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {post.isPinned && (
              <Pin className="h-5 w-5 text-yellow-500" />
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{post.title}</h1>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <span className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {post.author?.firstName} {post.author?.lastName}
                </span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(post.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {post.viewCount} vistas
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Link
              to={`/posts/${post.id}/edit`}
              className="btn-secondary"
            >
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Link>
          </div>
        </div>
      </div>

      <div className="card">
        {/* Imagen destacada */}
        {post.featuredImage && (
          <div className="mb-6">
            <img 
              src={post.featuredImage} 
              alt={post.title}
              className="w-full h-64 object-cover rounded-lg shadow-md"
            />
          </div>
        )}

        {/* Extracto */}
        {post.excerpt && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg border-l-4 border-primary-500">
            <p className="text-gray-700 italic text-lg leading-relaxed">
              {post.excerpt}
            </p>
          </div>
        )}

        {/* Contenido principal */}
        <div className="prose max-w-none">
          <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Tags:</h3>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-100 text-primary-800 text-sm rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
