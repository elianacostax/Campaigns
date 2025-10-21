import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { TextEditor } from '../components/TextEditor'
import { postsService, categoriesService } from '../services/api'
import toast from 'react-hot-toast'

export const PostEdit = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [content, setContent] = useState('')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    fetchPost()
    fetchCategories()
  }, [id])

  const fetchPost = async () => {
    try {
      const response = await postsService.getById(id)
      const post = response.data.data.post
      setContent(post.content)
      setValue('title', post.title)
      setValue('excerpt', post.excerpt)
      setValue('status', post.status)
      setValue('categoryId', post.categoryId)
      setValue('tags', post.tags.join(', '))
      setValue('isPinned', post.isPinned)
    } catch (error) {
      toast.error('Error cargando post')
      navigate('/posts')
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await categoriesService.getAll({ isActive: true })
      setCategories(response.data.data.categories)
    } catch (error) {
      toast.error('Error cargando categorías')
    }
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const postData = {
        ...data,
        content,
        tags: data.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      }

      await postsService.update(id, postData)
      toast.success('Post actualizado exitosamente')
      navigate('/posts', { state: { refresh: true } })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error actualizando el post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate(`/posts/${id}`)}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar Post</h1>
          <p className="text-gray-600">Modifica el contenido de tu post</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <label htmlFor="title" className="form-label">Título *</label>
              <input
                {...register('title', { required: 'El título es requerido' })}
                type="text"
                className="form-input"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Contenido *</label>
              <TextEditor
                value={content}
                onChange={setContent}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado</h3>
              <select {...register('status')} className="form-input">
                <option value="DRAFT">Borrador</option>
                <option value="PUBLISHED">Publicado</option>
                <option value="ARCHIVED">Archivado</option>
              </select>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Categoría</h3>
              <select
                {...register('categoryId', { required: 'La categoría es requerida' })}
                className="form-input"
              >
                <option value="">Seleccionar categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
              <textarea
                {...register('excerpt')}
                rows={4}
                className="form-input"
              />
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
              <input
                {...register('tags')}
                type="text"
                className="form-input"
                placeholder="phishing, malware, red-team"
              />
            </div>

            <div className="card">
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
