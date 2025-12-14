import { supabase } from '../lib/supabase'

interface FinanceSidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
  onLogout: () => void
}

export default function FinanceSidebar({ currentPage, onPageChange, onLogout }: FinanceSidebarProps) {
  const handleLogout = async () => {
    await supabase.auth.signOut()
    onLogout()
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'transactions', label: 'Transações', icon: '💸' },
    { id: 'accounts', label: 'Contas', icon: '🏦' },
    { id: 'categories', label: 'Categorias', icon: '🏷️' },
    { id: 'budgets', label: 'Orçamentos', icon: '📈' },
  ]

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">💰 Financeiro</h1>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onPageChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  currentPage === item.id
                    ? 'bg-indigo-50 text-indigo-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <span className="text-xl">🚪</span>
          <span>Sair</span>
        </button>
      </div>
    </div>
  )
}

