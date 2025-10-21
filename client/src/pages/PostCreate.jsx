import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Save, Eye, Upload } from 'lucide-react'
import { TextEditor } from '../components/TextEditor'
import { postsService, categoriesService, uploadService } from '../services/api'
import toast from 'react-hot-toast'

export const PostCreate = () => {
  const [content, setContent] = useState('')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      excerpt: '',
      status: 'PUBLISHED',
      categoryId: '',
      tags: '',
      isPinned: false
    }
  })

  const watchedTitle = watch('title')
  const watchedExcerpt = watch('excerpt')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesService.getAll({ isActive: true })
        setCategories(response.data.data.categories)
      } catch (error) {
        toast.error('Error cargando categorías')
      }
    }

    fetchCategories()
  }, [])

  const onSubmit = async (data) => {
    if (!content.trim()) {
      toast.error('El contenido es requerido')
      return
    }

    if (content.trim().length < 50) {
      toast.error('El contenido debe tener al menos 50 caracteres')
      return
    }

    if (!data.categoryId) {
      toast.error('Debes seleccionar una categoría')
      return
    }

    // Verificar que tenemos token
    const token = localStorage.getItem('token')
    console.log('Token disponible:', !!token)
    console.log('Token:', token)

    setLoading(true)
    try {
      const postData = {
        ...data,
        content,
        tags: (data.tags || '').split(',').map(tag => tag.trim()).filter(tag => tag)
      }

      console.log('Datos del post a crear:', postData)
      console.log('Tipo de tags:', typeof postData.tags)
      console.log('Tags es array:', Array.isArray(postData.tags))
      console.log('Tags contenido:', postData.tags)
      const response = await postsService.create(postData)
      console.log('Respuesta del servidor:', response.data)
      toast.success('Post creado exitosamente')
      navigate('/posts', { state: { refresh: true } })
    } catch (error) {
      console.error('Error completo:', error)
      console.error('Error response:', error.response?.data)
      console.error('Error status:', error.response?.status)
      console.error('Error headers:', error.response?.headers)
      toast.error(error.response?.data?.message || 'Error creando el post')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (file) => {
    try {
      const response = await uploadService.uploadImage(file)
      return response.data.data.url
    } catch (error) {
      toast.error('Error subiendo imagen')
      return null
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/posts')}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Crear Post</h1>
            <p className="text-sm lg:text-base text-gray-600">Escribe un nuevo artículo para tu blog</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="btn-secondary text-sm"
          >
            <Eye className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">{previewMode ? 'Editar' : 'Vista Previa'}</span>
            <span className="sm:hidden">{previewMode ? 'Editar' : 'Vista'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="form-label">
                Título *
              </label>
              <input
                {...register('title', {
                  required: 'El título es requerido',
                  minLength: {
                    value: 5,
                    message: 'El título debe tener al menos 5 caracteres'
                  }
                })}
                type="text"
                className="form-input"
                placeholder="Título del post..."
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Content Editor */}
            <div>
              <label className="form-label">
                Contenido *
              </label>
              <TextEditor
                value={content}
                onChange={setContent}
                placeholder="Escribe el contenido de tu post aquí..."
              />
            </div>

            {/* Preview */}
            {previewMode && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Vista Previa</h3>
                <div className="prose max-w-none">
                  <h1 className="text-2xl font-bold text-gray-900 mb-4">
                    {watchedTitle || 'Título del post'}
                  </h1>
                  <div 
                    className="text-gray-700"
                    dangerouslySetInnerHTML={{ __html: content || '<p>Contenido del post...</p>' }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado</h3>
              <select
                {...register('status')}
                className="form-input"
              >
                <option value="DRAFT">Borrador</option>
                <option value="PUBLISHED">Publicado</option>
                <option value="ARCHIVED">Archivado</option>
              </select>
            </div>

            {/* Category */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Categoría</h3>
              <select
                {...register('categoryId', {
                  required: 'La categoría es requerida'
                })}
                className="form-input"
              >
                <option value="">Seleccionar categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
              )}
            </div>

            {/* Excerpt */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumen</h3>
              <textarea
                {...register('excerpt')}
                rows={4}
                className="form-input"
                placeholder="Breve resumen del post (opcional)..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Si no proporcionas un resumen, se generará automáticamente del contenido.
              </p>
            </div>

            {/* Tags */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
              <input
                {...register('tags')}
                type="text"
                className="form-input"
                placeholder="phishing, malware, red-team (separados por comas)"
              />
              <p className="mt-1 text-xs text-gray-500">
                Separa los tags con comas
              </p>
            </div>

            {/* Options */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Opciones</h3>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    {...register('isPinned')}
                    type="checkbox"
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Fijar post</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="card">
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Guardando...' : 'Guardar Post'}
                </button>
                
                <button
                  type="button"
                  onClick={() => navigate('/posts')}
                  className="w-full btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
