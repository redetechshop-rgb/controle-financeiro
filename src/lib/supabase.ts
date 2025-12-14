import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase - Controle Financeiro
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ovecwyzyabegbtloitzm.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92ZWN3eXp5YWJlZ2J0bG9pdHptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NjkwMTUsImV4cCI6MjA4MTI0NTAxNX0.b6dmxZofFpeLFMaP9jvsO_S-xtzrXI9Q5hjZSr8DBz0'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ========== TIPOS E INTERFACES ==========

export type TransactionType = 'receita' | 'despesa' | 'transferencia'
export type CategoryType = 'receita' | 'despesa'
export type AccountType = 'conta_corrente' | 'poupanca' | 'carteira' | 'investimento' | 'cartao_credito' | 'outro'
export type BudgetPeriod = 'mensal' | 'anual' | 'personalizado'
export type RecurringFrequency = 'diaria' | 'semanal' | 'mensal' | 'anual'

export interface Category {
  id: string
  name: string
  type: CategoryType
  icon: string | null
  color: string | null
  user_id: string
  created_at: string
  updated_at: string
}

export interface Account {
  id: string
  name: string
  type: AccountType
  balance: number
  initial_balance: number
  bank_name: string | null
  account_number: string | null
  color: string | null
  icon: string | null
  is_active: boolean
  user_id: string
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  description: string | null
  transaction_date: string
  category_id: string | null
  account_id: string | null
  target_account_id: string | null
  is_recurring: boolean
  recurring_frequency: RecurringFrequency | null
  tags: string[] | null
  notes: string | null
  user_id: string
  created_at: string
  updated_at: string
}

export interface Budget {
  id: string
  name: string
  category_id: string | null
  amount: number
  period: BudgetPeriod
  start_date: string
  end_date: string | null
  is_active: boolean
  user_id: string
  created_at: string
  updated_at: string
}

// Tipos para inserção (sem campos gerados automaticamente)
export type CategoryInsert = Omit<Category, 'id' | 'created_at' | 'updated_at'>
export type AccountInsert = Omit<Account, 'id' | 'created_at' | 'updated_at' | 'balance'>
export type TransactionInsert = Omit<Transaction, 'id' | 'created_at' | 'updated_at'>
export type BudgetInsert = Omit<Budget, 'id' | 'created_at' | 'updated_at'>

// Tipos legados (para compatibilidade com componentes antigos)
export type Prioridade = 'baixa' | 'media' | 'alta'

export interface Task {
  id: string
  nome: string
  descricao: string | null
  prioridade: Prioridade
  ordem: number
  data_vencimento: string | null
  concluida: boolean
  created_at: string
  updated_at: string
}

export interface Idea {
  id: string
  tema: string
  tipo: 'carrossel' | 'video'
  conteudo: string
  created_at: string
  updated_at: string
}
