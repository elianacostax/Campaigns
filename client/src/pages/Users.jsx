import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Edit, Trash2, User, Mail, Calendar, X } from 'lucide-react'
import { usersService } from '../services/api'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'

export const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await usersService.getAll()
      setUsers(response.data.data.users)
    } catch (error) {
      toast.error('Error cargando usuarios')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      try {
        setDeletingId(id)
        await usersService.delete(id)
        toast.success('Usuario eliminado exitosamente')
        fetchUsers()
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error eliminando usuario')
      } finally {
        setDeletingId(null)
      }
    }
  }

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      role: 'MEMBER',
      password: '',
      confirmPassword: '',
      isActive: true,
    }
  })

  const onCreateUser = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }

    setCreating(true)
    try {
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        username: data.username.trim(),
        email: data.email.trim(),
        role: data.role,
        password: data.password,
        isActive: !!data.isActive,
      }
      await usersService.create(payload)
      toast.success('Usuario creado correctamente')
      setShowCreate(false)
      reset()
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creando usuario')
    } finally {
      setCreating(false)
    }
  }

  // Edit form
  const { register: editRegister, handleSubmit: editHandleSubmit, reset: editReset, watch: editWatch, formState: { errors: editErrors } } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      role: 'MEMBER',
      isActive: true,
      password: '',
      confirmPassword: '',
    }
  })

  const editPassword = editWatch('password')

  const openEdit = (user) => {
    setEditingUser(user)
    editReset({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      username: user.username || '',
      email: user.email || '',
      role: user.role || 'MEMBER',
      isActive: !!user.isActive,
      password: '',
      confirmPassword: '',
    })
    setShowEdit(true)
  }

  const onUpdateUser = async (data) => {
    if (!editingUser) return
    
    // Validar contraseñas si se proporcionan
    if (data.password && data.password !== data.confirmPassword) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    
    setUpdating(true)
    try {
      const payload = {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        username: data.username.trim(),
        email: data.email.trim(),
        role: data.role,
        isActive: !!data.isActive,
      }
      
      // Solo incluir contraseña si se proporciona
      if (data.password && data.password.trim()) {
        payload.password = data.password.trim()
      }
      
      await usersService.update(editingUser.id, payload)
      toast.success('Usuario actualizado correctamente')
      setShowEdit(false)
      setEditingUser(null)
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error actualizando usuario')
    } finally {
      setUpdating(false)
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          <p className="text-gray-600">Gestiona los usuarios del sistema</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Crear Usuario
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700">
                          {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${
                      user.role === 'ADMIN' ? 'badge-primary' : 'badge-secondary'
                    }`}>
                      {user.role === 'ADMIN' ? 'Administrador' : 'Miembro'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`badge ${
                      user.isActive ? 'badge-success' : 'badge-danger'
                    }`}>
                      {user.isActive ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="text-gray-600 hover:text-gray-900" onClick={() => openEdit(user)}>
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className={`text-red-600 hover:text-red-900 ${deletingId === user.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={deletingId === user.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear Usuario */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => !creating && setShowCreate(false)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Crear Usuario</h2>
              <button className="p-2 text-gray-400 hover:text-gray-600" onClick={() => !creating && setShowCreate(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onCreateUser)} className="px-6 py-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Nombre</label>
                  <input
                    className="form-input"
                    {...register('firstName', { required: 'El nombre es requerido', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })}
                    placeholder="Juan"
                  />
                  {errors.firstName && <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="form-label">Apellido</label>
                  <input
                    className="form-input"
                    {...register('lastName', { required: 'El apellido es requerido', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })}
                    placeholder="Pérez"
                  />
                  {errors.lastName && <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Usuario</label>
                  <input
                    className="form-input"
                    {...register('username', { required: 'El usuario es requerido', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })}
                    placeholder="jperez"
                  />
                  {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>}
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    {...register('email', { required: 'El email es requerido', pattern: { value: /[^@\s]+@[^@\s]+\.[^@\s]+/, message: 'Email inválido' } })}
                    placeholder="jperez@empresa.com"
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Rol</label>
                  <select className="form-input" {...register('role', { required: true })}>
                    <option value="MEMBER">Miembro</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input type="checkbox" id="isActive" className="form-checkbox" {...register('isActive')} />
                  <label htmlFor="isActive" className="text-sm text-gray-700">Activo</label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Contraseña</label>
                  <input
                    type="password"
                    className="form-input"
                    {...register('password', { required: 'La contraseña es requerida', minLength: { value: 6, message: 'Mínimo 6 caracteres' } })}
                    placeholder="••••••"
                  />
                  {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="form-label">Confirmar Contraseña</label>
                  <input
                    type="password"
                    className="form-input"
                    {...register('confirmPassword', { required: 'Confirma la contraseña' })}
                    placeholder="••••••"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-gray-200">
                <button type="button" className="btn-secondary" onClick={() => { if (!creating) { setShowCreate(false); reset(); } }}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? 'Creando...' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Editar Usuario */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => !updating && setShowEdit(false)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-lg shadow-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Editar Usuario</h2>
              <button className="p-2 text-gray-400 hover:text-gray-600" onClick={() => !updating && setShowEdit(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={editHandleSubmit(onUpdateUser)} className="px-6 py-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Nombre</label>
                  <input className="form-input" {...editRegister('firstName', { required: 'El nombre es requerido', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })} />
                  {editErrors.firstName && <p className="mt-1 text-sm text-red-600">{editErrors.firstName.message}</p>}
                </div>
                <div>
                  <label className="form-label">Apellido</label>
                  <input className="form-input" {...editRegister('lastName', { required: 'El apellido es requerido', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })} />
                  {editErrors.lastName && <p className="mt-1 text-sm text-red-600">{editErrors.lastName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Usuario</label>
                  <input className="form-input" {...editRegister('username', { required: 'El usuario es requerido', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
                  {editErrors.username && <p className="mt-1 text-sm text-red-600">{editErrors.username.message}</p>}
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <input type="email" className="form-input" {...editRegister('email', { required: 'El email es requerido', pattern: { value: /[^@\s]+@[^@\s]+\.[^@\s]+/, message: 'Email inválido' } })} />
                  {editErrors.email && <p className="mt-1 text-sm text-red-600">{editErrors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Rol</label>
                  <select className="form-input" {...editRegister('role', { required: true })}>
                    <option value="MEMBER">Miembro</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <input type="checkbox" id="editIsActive" className="form-checkbox" {...editRegister('isActive')} />
                  <label htmlFor="editIsActive" className="text-sm text-gray-700">Activo</label>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Cambiar Contraseña (Opcional)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Nueva Contraseña</label>
                    <input
                      type="password"
                      className="form-input"
                      {...editRegister('password', { 
                        minLength: { value: 6, message: 'Mínimo 6 caracteres' }
                      })}
                      placeholder="Dejar vacío para mantener la actual"
                    />
                    {editErrors.password && <p className="mt-1 text-sm text-red-600">{editErrors.password.message}</p>}
                  </div>
                  <div>
                    <label className="form-label">Confirmar Nueva Contraseña</label>
                    <input
                      type="password"
                      className="form-input"
                      {...editRegister('confirmPassword', {
                        validate: (value) => {
                          if (editPassword && value !== editPassword) {
                            return 'Las contraseñas no coinciden'
                          }
                          return true
                        }
                      })}
                      placeholder="Confirmar nueva contraseña"
                    />
                    {editErrors.confirmPassword && <p className="mt-1 text-sm text-red-600">{editErrors.confirmPassword.message}</p>}
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Deja los campos de contraseña vacíos si no quieres cambiar la contraseña actual.
                </p>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2 border-t border-gray-200">
                <button type="button" className="btn-secondary" onClick={() => { if (!updating) { setShowEdit(false); setEditingUser(null); } }}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={updating}>
                  {updating ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
