import { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import FinanceSidebar from './components/FinanceSidebar'
import Dashboard from './components/Dashboard'
import Transactions from './components/Transactions'
import Accounts from './components/Accounts'
import Categories from './components/Categories'
import Budgets from './components/Budgets'

type Page = 'dashboard' | 'transactions' | 'accounts' | 'categories' | 'budgets'

function App() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  useEffect(() => {
    // Verificar se há usuário logado
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Ouvir mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleAuthSuccess = () => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })
  }

  const handleLogout = () => {
    setUser(null)
    setCurrentPage('dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Carregando...</div>
      </div>
    )
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <FinanceSidebar
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page as Page)}
        onLogout={handleLogout}
      />

      <div className="flex-1 ml-64 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-8 py-6">
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'transactions' && <Transactions />}
          {currentPage === 'accounts' && <Accounts />}
          {currentPage === 'categories' && <Categories />}
          {currentPage === 'budgets' && <Budgets />}
        </div>
      </div>
    </div>
  )
}

export default App
