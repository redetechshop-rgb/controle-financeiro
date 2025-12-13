import { useState } from 'react'
import { Prioridade } from '../lib/supabase'

interface TaskFormProps {
  onSubmit: (nome: string, descricao: string, prioridade: Prioridade, data_vencimento?: string | null) => void
  onCancel: () => void
  initialNome?: string
  initialDescricao?: string
  initialPrioridade?: Prioridade
  initialDataVencimento?: string | null
  submitLabel?: string
}

export default function TaskForm({
  onSubmit,
  onCancel,
  initialNome = '',
  initialDescricao = '',
  initialPrioridade = 'media',
  initialDataVencimento = null,
  submitLabel = 'Criar Tarefa',
}: TaskFormProps) {
  const [nome, setNome] = useState(initialNome)
  const [descricao, setDescricao] = useState(initialDescricao)
  const [prioridade, setPrioridade] = useState<Prioridade>(initialPrioridade)
  const [dataVencimento, setDataVencimento] = useState(
    initialDataVencimento ? initialDataVencimento.split('T')[0] : ''
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (nome.trim()) {
      onSubmit(
        nome.trim(),
        descricao.trim(),
        prioridade,
        dataVencimento || null
      )
      if (!initialNome) {
        setNome('')
        setDescricao('')
        setPrioridade('media')
        setDataVencimento('')
      }
    }
  }

  return (
    <div className="bg-white border border-[#e9e9e7] rounded-lg p-6 mb-6">
      <h2 className="text-xl font-semibold text-[#37352f] mb-6">
        {submitLabel === 'Criar Tarefa' ? 'Nova Tarefa' : 'Editar Tarefa'}
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full px-3 py-2 text-[#37352f] bg-white border border-[#e9e9e7] rounded focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2] text-base font-medium placeholder:text-[#9b9a97]"
            placeholder="Nome da tarefa"
            required
            autoFocus
          />
        </div>

        <div className="mb-4">
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full px-3 py-2 text-[#37352f] bg-white border border-[#e9e9e7] rounded focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2] text-sm resize-none placeholder:text-[#9b9a97] min-h-[80px]"
            placeholder="Descrição (opcional)"
            rows={3}
          />
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-[#787774] mb-2 uppercase tracking-wide">
            Data de Vencimento (Opcional)
          </label>
          <input
            type="date"
            value={dataVencimento}
            onChange={(e) => setDataVencimento(e.target.value)}
            className="w-full px-3 py-2 text-sm text-[#37352f] bg-white border border-[#e9e9e7] rounded hover:bg-[#f7f6f3] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2]"
          />
        </div>

        <div className="mb-6">
          <label className="block text-xs font-medium text-[#787774] mb-2 uppercase tracking-wide">
            Prioridade
          </label>
          <select
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value as Prioridade)}
            className="w-full px-3 py-2 text-sm text-[#37352f] bg-[#f7f6f3] border border-[#e9e9e7] rounded hover:bg-[#e9e9e7] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-transparent"
          >
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
          </select>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors font-medium"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  )
}