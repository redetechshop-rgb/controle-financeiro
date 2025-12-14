import { useEffect, useState } from 'react'
import { supabase, Account, Transaction } from '../lib/supabase'

export default function Dashboard() {
  const [totalBalance, setTotalBalance] = useState(0)
  const [monthlyIncome, setMonthlyIncome] = useState(0)
  const [monthlyExpenses, setMonthlyExpenses] = useState(0)
  const [accounts, setAccounts] = useState<Account[]>([])
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  const currentMonth = new Date()
  currentMonth.setDate(1)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Carregar saldo total
      const { data: balanceData } = await supabase.rpc('get_user_total_balance', {
        user_uuid: user.id
      })
      setTotalBalance(balanceData || 0)

      // Carregar receitas do mês
      const { data: incomeData } = await supabase.rpc('get_monthly_income', {
        user_uuid: user.id,
        target_month: currentMonth.toISOString().split('T')[0]
      })
      setMonthlyIncome(incomeData || 0)

      // Carregar despesas do mês
      const { data: expensesData } = await supabase.rpc('get_monthly_expenses', {
        user_uuid: user.id,
        target_month: currentMonth.toISOString().split('T')[0]
      })
      setMonthlyExpenses(expensesData || 0)

      // Carregar contas
      const { data: accountsData } = await supabase
        .from('accounts')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      setAccounts(accountsData || [])

      // Carregar transações recentes
      const { data: transactionsData } = await supabase
        .from('transactions')
        .select('*')
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentTransactions(transactionsData || [])
    } catch (error) {
      console.error('Erro ao carregar dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando...</div>
      </div>
    )
  }

  const balance = monthlyIncome - monthlyExpenses

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Saldo Total</p>
              <p className={`text-2xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(totalBalance)}
              </p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Receitas do Mês</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(monthlyIncome)}
              </p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Despesas do Mês</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(monthlyExpenses)}
              </p>
            </div>
            <div className="text-3xl">📉</div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Saldo do Mês</p>
              <p className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(balance)}
              </p>
            </div>
            <div className="text-3xl">💵</div>
          </div>
        </div>
      </div>

      {/* Contas */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Suas Contas</h2>
        {accounts.length === 0 ? (
          <p className="text-gray-500">Nenhuma conta cadastrada ainda.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <div key={account.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{account.name}</h3>
                  <span className="text-xs text-gray-500 capitalize">{account.type.replace('_', ' ')}</span>
                </div>
                <p className={`text-xl font-bold ${account.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(account.balance)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transações Recentes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Transações Recentes</h2>
        {recentTransactions.length === 0 ? (
          <p className="text-gray-500">Nenhuma transação registrada ainda.</p>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{transaction.description || 'Sem descrição'}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(transaction.transaction_date).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className={`font-bold ${transaction.type === 'receita' ? 'text-green-600' : 'text-red-600'}`}>
                  {transaction.type === 'receita' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

