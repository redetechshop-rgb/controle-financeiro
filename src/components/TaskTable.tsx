import { Task, Prioridade } from '../lib/supabase'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import TaskTableRow from './TaskTableRow'

interface TaskTableProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onReorder: (tasks: Task[]) => void
  onToggleComplete: (task: Task) => void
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

export default function TaskTable({
  tasks,
  onEdit,
  onDelete,
  onReorder,
  onToggleComplete,
}: TaskTableProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((task) => task.id === active.id)
      const newIndex = tasks.findIndex((task) => task.id === over.id)

      const newTasks = arrayMove(tasks, oldIndex, newIndex)
      onReorder(newTasks)
    }
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-[#787774] text-sm mb-2">Nenhuma tarefa encontrada</div>
        <div className="text-[#9b9a97] text-xs">Crie uma nova tarefa para começar</div>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="border border-[#e9e9e7] rounded-lg overflow-hidden">
        {/* Table Header */}
        <div className="bg-[#f7f6f3] border-b border-[#e9e9e7] grid grid-cols-[40px_40px_1fr_120px_120px_100px] gap-4 px-4 py-2 text-xs font-semibold text-[#787774] uppercase tracking-wide">
          <div></div>
          <div></div>
          <div>Nome</div>
          <div>Prioridade</div>
          <div>Data</div>
          <div className="text-right">Ações</div>
        </div>

        {/* Table Body */}
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          <div>
            {tasks.map((task) => (
              <TaskTableRow
                key={task.id}
                task={task}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleComplete={onToggleComplete}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </DndContext>
  )
}

export { prioridadeColors, prioridadeLabels }
