import { Task } from '../lib/supabase'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { prioridadeColors, prioridadeLabels } from './TaskTable'

interface TaskTableRowProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onToggleComplete: (task: Task) => void
}

export default function TaskTableRow({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
}: TaskTableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`grid grid-cols-[40px_40px_1fr_120px_120px_100px] gap-4 px-4 py-3 border-b border-[#e9e9e7] hover:bg-[#f7f6f3] transition-colors items-center group ${
        task.concluida ? 'bg-[#f7f6f3] opacity-75' : ''
      }`}
    >
      {/* Drag Handle */}
      <div className="flex items-center">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-[#9b9a97] hover:text-[#37352f] opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Reordenar tarefa"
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
              d="M4 8h16M4 16h16"
            />
          </svg>
        </button>
      </div>

      {/* Checkbox Concluído */}
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={task.concluida}
          onChange={() => onToggleComplete(task)}
          className="w-4 h-4 text-[#2383e2] border-[#e9e9e7] rounded focus:ring-[#2383e2] cursor-pointer"
        />
      </div>

      {/* Nome */}
      <div className="min-w-0">
        <div
          className={`font-medium text-sm truncate ${
            task.concluida
              ? 'line-through text-[#787774]'
              : 'text-[#37352f]'
          }`}
        >
          {task.nome}
        </div>
        {task.descricao && (
          <div className="text-xs text-[#787774] truncate mt-0.5">
            {task.descricao}
          </div>
        )}
      </div>

      {/* Prioridade */}
      <div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${prioridadeColors[task.prioridade]}`}
        >
          {prioridadeLabels[task.prioridade]}
        </span>
      </div>

      {/* Data */}
      <div className="text-xs text-[#787774]">
        {task.data_vencimento
          ? formatDate(task.data_vencimento)
          : formatDate(task.created_at)}
      </div>

      {/* Ações */}
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={() => onEdit(task)}
          className="p-1.5 text-[#787774] hover:text-[#37352f] hover:bg-[#e9e9e7] rounded opacity-0 group-hover:opacity-100 transition-all"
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
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-[#787774] hover:text-[#d32f2f] hover:bg-[#ffebee] rounded opacity-0 group-hover:opacity-100 transition-all"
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
  )
}
