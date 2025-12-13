import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rlgrmsipntnuxlyodgbz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJsZ3Jtc2lwbnRudXhseW9kZ2J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NTMyMDIsImV4cCI6MjA4MTIyOTIwMn0.xmiprr3Hvo8YJzMaFwcCZUvfiOgiMtBNMUsp64pBPDI'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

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
