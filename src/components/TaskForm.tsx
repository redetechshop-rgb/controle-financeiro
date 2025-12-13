import { useState } from 'react'
import { Prioridade } from '../lib/supabase'

interface TaskFormProps {
  onSubmit: (nome: string, descricao: string, prioridade: Prioridade) => void
  onCancel: () => void
  initialNome?: string
  initialDescricao?: string
  initialPrioridade?: Prioridade
  submitLabel?: string
}

export default function TaskForm({
  onSubmit,
  onCancel,
  initialNome = '',
  initialDescricao = '',
  initialPrioridade = 'media',
  submitLabel = 'Criar Tarefa'
}: TaskFormProps) {
  const [nome, setNome] = useState(initialNome)
  const [descricao, setDescricao] = useState(initialDescricao)
  const [prioridade, setPrioridade] = useState<Prioridade>(initialPrioridade)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (nome.trim()) {
      onSubmit(nome.trim(), descricao.trim(), prioridade)
      setNome('')
      setDescricao('')
      setPrioridade('media')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        {submitLabel === 'Criar Tarefa' ? 'Nova Tarefa' : 'Editar Tarefa'}
      </h2>
      
      <div className="mb-4">
        <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
          Nome da Tarefa *
        </label>
        <input
          type="text"
          id="nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Digite o nome da tarefa"
          required
        />
      </div>

      <div className="mb-4">
        <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
          Descrição
        </label>
        <textarea
          id="descricao"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
          rows={3}
          placeholder="Digite a descrição da tarefa (opcional)"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="prioridade" className="block text-sm font-medium text-gray-700 mb-2">
          Prioridade
        </label>
        <select
          id="prioridade"
          value={prioridade}
          onChange={(e) => setPrioridade(e.target.value as Prioridade)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="baixa">Baixa</option>
          <option value="media">Média</option>
          <option value="alta">Alta</option>
        </select>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
