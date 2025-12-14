import { useEffect, useState } from 'react'
import { supabase, Account, AccountInsert } from '../lib/supabase'

export default function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAccount, setEditingAccount] = useState<Account | null>(null)

  const [formData, setFormData] = useState<Partial<AccountInsert>>({
    name: '',
    type: 'conta_corrente',
    initial_balance: 0,
    bank_name: '',
    account_number: null,
    color: '#3B82F6',
    icon: null,
    is_active: true,
  })

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAccounts(data || [])
    } catch (error) {
      console.error('Erro ao carregar contas:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const accountData: AccountInsert = {
        name: formData.name || '',
        type: formData.type || 'conta_corrente',
        initial_balance: 0,
        bank_name: formData.bank_name || null,
        account_number: null,
        color: null,
        icon: null,
        is_active: true,
        user_id: user.id,
      } as AccountInsert

      if (editingAccount) {
        const { error } = await supabase
          .from('accounts')
          .update(accountData)
          .eq('id', editingAccount.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('accounts')
          .insert([accountData])

        if (error) throw error
      }

      resetForm()
      loadAccounts()
    } catch (error: any) {
      alert('Erro ao salvar conta: ' + error.message)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta conta?')) return

    try {
      const { error } = await supabase
        .from('accounts')
        .delete()
        .eq('id', id)

      if (error) throw error
      loadAccounts()
    } catch (error: any) {
      alert('Erro ao excluir conta: ' + error.message)
    }
  }

  const handleEdit = (account: Account) => {
    setEditingAccount(account)
    setFormData({
      name: account.name,
      type: account.type,
      initial_balance: 0,
      bank_name: account.bank_name || '',
      account_number: null,
      color: null,
      icon: null,
      is_active: account.is_active,
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'conta_corrente',
      initial_balance: 0,
      bank_name: '',
      account_number: null,
      color: null,
      icon: null,
      is_active: true,
    })
    setEditingAccount(null)
    setShowForm(false)
  }


  if (loading) {
    return <div className="text-center py-8 text-gray-500">Carregando...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Contas</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
        >
          {showForm ? 'Cancelar' : '+ Nova Conta'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-bold mb-4">
            {editingAccount ? 'Editar Conta' : 'Nova Conta'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Cartão/Conta *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Ex: Nubank, Itaú, etc."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Banco (opcional)
                </label>
                <input
                  type="text"
                  value={formData.bank_name || ''}
                  onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  placeholder="Ex: Nubank, Itaú, Bradesco..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
              >
                {editingAccount ? 'Atualizar' : 'Criar'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="bg-white rounded-lg border border-gray-200 p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{account.name}</h3>
                {account.bank_name && (
                  <p className="text-sm text-gray-500 mt-1">{account.bank_name}</p>
                )}
              </div>
            </div>


            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(account)}
                className="flex-1 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-100 text-sm font-medium"
              >
                Editar
              </button>
              <button
                onClick={() => handleDelete(account.id)}
                className="flex-1 bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 text-sm font-medium"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && !showForm && (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">Nenhuma conta cadastrada ainda.</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Criar Primeira Conta
          </button>
        </div>
      )}
    </div>
  )
}

