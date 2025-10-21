import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { User, Mail, Calendar, Shield, Save } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { authService } from '../services/api'
import toast from 'react-hot-toast'

export const Profile = () => {
  const { user, updateUser } = useAuth()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      username: user?.username || '',
    }
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      // Aquí implementarías la actualización del perfil
      toast.success('Perfil actualizado exitosamente')
    } catch (error) {
      toast.error('Error actualizando perfil')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
        <p className="text-gray-600">Gestiona tu información personal</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Información del usuario */}
        <div className="lg:col-span-1">
          <div className="card text-center">
            <div className="h-20 w-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-primary-700">
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {user?.firstName} {user?.lastName}
            </h3>
            <p className="text-gray-600">@{user?.username}</p>
            <div className="mt-4">
              <span className={`badge ${
                user?.role === 'ADMIN' ? 'badge-primary' : 'badge-secondary'
              }`}>
                <Shield className="h-3 w-3 mr-1" />
                {user?.role === 'ADMIN' ? 'Administrador' : 'Miembro'}
              </span>
            </div>
            <div className="mt-4 text-sm text-gray-500">
              <div className="flex items-center justify-center">
                <Mail className="h-4 w-4 mr-2" />
                {user?.email}
              </div>
              <div className="flex items-center justify-center mt-2">
                <Calendar className="h-4 w-4 mr-2" />
                Miembro desde {new Date(user?.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        {/* Formulario de edición */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Información Personal
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="form-label">
                    Nombre
                  </label>
                  <input
                    {...register('firstName', {
                      required: 'El nombre es requerido'
                    })}
                    type="text"
                    className="form-input"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="form-label">
                    Apellido
                  </label>
                  <input
                    {...register('lastName', {
                      required: 'El apellido es requerido'
                    })}
                    type="text"
                    className="form-input"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="email" className="form-label">
                  Email
                </label>
                <input
                  {...register('email', {
                    required: 'El email es requerido',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Email inválido'
                    }
                  })}
                  type="email"
                  className="form-input"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="mt-4">
                <label htmlFor="username" className="form-label">
                  Nombre de usuario
                </label>
                <input
                  {...register('username', {
                    required: 'El nombre de usuario es requerido',
                    minLength: {
                      value: 3,
                      message: 'El nombre de usuario debe tener al menos 3 caracteres'
                    }
                  })}
                  type="text"
                  className="form-input"
                />
                {errors.username && (
                  <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                )}
              </div>

              <div className="mt-6">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary disabled:opacity-50"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
