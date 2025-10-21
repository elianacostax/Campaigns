import { useState } from 'react'
import { postsService } from '../services/api'

export const TestAPI = () => {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    try {
      console.log('Probando conexión con la API...')
      const response = await postsService.getAll({ limit: 5 })
      console.log('Respuesta de la API:', response)
      setResult(response.data)
    } catch (error) {
      console.error('Error en la conexión:', error)
      setResult({ error: error.message, details: error.response?.data })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Prueba de Conexión API</h1>
      
      <button 
        onClick={testConnection}
        disabled={loading}
        className="btn-primary mb-4"
      >
        {loading ? 'Probando...' : 'Probar Conexión'}
      </button>

      {result && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-2">Resultado:</h2>
          <pre className="bg-gray-100 p-4 rounded overflow-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}
