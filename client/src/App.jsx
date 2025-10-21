import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute'
import { Layout } from './components/Layout'
import { Login } from './pages/Login'
import { Dashboard } from './pages/Dashboard'
import { Posts } from './pages/Posts'
import { PostCreate } from './pages/PostCreate'
import { PostEdit } from './pages/PostEdit'
import { PostView } from './pages/PostView'
import { Categories } from './pages/Categories'
import { Users } from './pages/Users'
import { Profile } from './pages/Profile'
import { TestAPI } from './pages/TestAPI'
import { SearchResults } from './pages/SearchResults'

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Ruta pública */}
        <Route path="/login" element={<Login />} />
        
        {/* Rutas protegidas */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="posts" element={<Posts />} />
          <Route path="posts/create" element={<PostCreate />} />
          <Route path="posts/:id/edit" element={<PostEdit />} />
          <Route path="posts/:id" element={<PostView />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        
        {/* Rutas de admin */}
        <Route path="/categories" element={
          <AdminRoute>
            <Layout />
          </AdminRoute>
        }>
          <Route index element={<Categories />} />
        </Route>
        
        <Route path="/users" element={
          <AdminRoute>
            <Layout />
          </AdminRoute>
        }>
          <Route index element={<Users />} />
        </Route>
        
        <Route path="/test" element={
          <AdminRoute>
            <Layout />
          </AdminRoute>
        }>
          <Route index element={<TestAPI />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
