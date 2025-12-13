import { Task, Prioridade } from '../lib/supabase'
import { supabase } from '../lib/supabase'
import { useState } from 'react'
import TaskForm from './TaskForm'

interface CalendarModalProps {
  date: Date
  tasks: Task[]
  onClose: () => void
  onTaskUpdate: () => void
}

const prioridadeColors: Record<Prioridade, string> = {
  baixa: 'bg-[#e3f2fd] text-[#1976d2]',
  media: 'bg-[#fff3e0] text-[#f57c00]',
  alta: 'bg-[#ffebee] text-[#d32f2f]',
}

const prioridadeLabels: Record<Prioridade, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
}

export default function CalendarModal({
  date,
  tasks,
  onClose,
  onTaskUpdate,
}: CalendarModalProps) {
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const handleToggleComplete = async (task: Task) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ concluida: !task.concluida })
        .eq('id', task.id)

      if (error) throw error
      onTaskUpdate()
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error)
      alert('Erro ao atualizar tarefa. Tente novamente.')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return
    }

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id)

      if (error) throw error
      onTaskUpdate()
    } catch (error) {
      console.error('Erro ao excluir tarefa:', error)
      alert('Erro ao excluir tarefa. Tente novamente.')
    }
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
  }

  const handleUpdateTask = async (
    id: string,
    nome: string,
    descricao: string,
    prioridade: Prioridade,
    data_vencimento: string | null
  ) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          nome,
          descricao: descricao || null,
          prioridade,
          data_vencimento,
        })
        .eq('id', id)

      if (error) throw error
      setEditingTask(null)
      onTaskUpdate()
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error)
      alert('Erro ao atualizar tarefa. Tente novamente.')
    }
  }

  if (editingTask) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[#37352f]">
                Editar Tarefa
              </h2>
              <button
                onClick={() => setEditingTask(null)}
                className="text-[#787774] hover:text-[#37352f]"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <TaskForm
              onSubmit={(nome, descricao, prioridade, data_vencimento) =>
                handleUpdateTask(
                  editingTask.id,
                  nome,
                  descricao,
                  prioridade,
                  data_vencimento || editingTask.data_vencimento
                )
              }
              onCancel={() => setEditingTask(null)}
              initialNome={editingTask.nome}
              initialDescricao={editingTask.descricao || ''}
              initialPrioridade={editingTask.prioridade}
              initialDataVencimento={editingTask.data_vencimento}
              submitLabel="Salvar Alterações"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-[#37352f] mb-1">
                {formatDate(date)}
              </h2>
              <p className="text-sm text-[#787774]">
                {tasks.length} {tasks.length === 1 ? 'tarefa' : 'tarefas'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-[#787774] hover:text-[#37352f] p-2 hover:bg-[#f7f6f3] rounded transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Lista de Tarefas */}
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#787774] text-sm">
                Nenhuma tarefa para esta data
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`border border-[#e9e9e7] rounded-lg p-4 ${
                    task.concluida ? 'bg-[#f7f6f3] opacity-75' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.concluida}
                      onChange={() => handleToggleComplete(task)}
                      className="mt-1 w-4 h-4 text-[#2383e2] border-[#e9e9e7] rounded focus:ring-[#2383e2]"
                    />
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`font-medium text-[#37352f] mb-1 ${
                          task.concluida ? 'line-through text-[#787774]' : ''
                        }`}
                      >
                        {task.nome}
                      </h3>
                      {task.descricao && (
                        <p
                          className={`text-sm text-[#787774] mb-2 ${
                            task.concluida ? 'line-through' : ''
                          }`}
                        >
                          {task.descricao}
                        </p>
                      )}
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${prioridadeColors[task.prioridade]}`}
                        >
                          {prioridadeLabels[task.prioridade]}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(task)}
                        className="p-2 text-[#787774] hover:text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors"
                        aria-label="Editar tarefa"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="p-2 text-[#787774] hover:text-[#d32f2f] hover:bg-[#ffebee] rounded transition-colors"
                        aria-label="Excluir tarefa"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
