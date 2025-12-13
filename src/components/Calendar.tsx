import { useState, useEffect } from 'react'
import { supabase, Task } from '../lib/supabase'
import CalendarModal from './CalendarModal'

interface CalendarProps {
  refreshTrigger?: number
}

export default function Calendar({ refreshTrigger }: CalendarProps = {}) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [tasksForDate, setTasksForDate] = useState<Task[]>([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTasks()
  }, [refreshTrigger])

  const loadTasks = async () => {
    try {
      setLoading(true)
      // Carregar TODAS as tarefas (com ou sem data_vencimento)
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: true })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (Date | null)[] = []

    // Dias vazios do início
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Dias do mês
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    return days
  }

  const getTasksForDate = (date: Date): Task[] => {
    // Normalizar a data para comparar apenas dia/mês/ano (ignorar hora)
    const year = date.getFullYear()
    const month = date.getMonth()
    const day = date.getDate()
    
    return tasks.filter((task) => {
      // Usar data_vencimento se existir, senão usar created_at
      const taskDateStr = task.data_vencimento || task.created_at
      if (!taskDateStr) return false
      
      // Converter a data da tarefa para Date object
      // Se for string no formato YYYY-MM-DD, criar Date corretamente
      let taskDate: Date
      if (typeof taskDateStr === 'string') {
        // Se já está no formato YYYY-MM-DD, usar diretamente
        const dateStr = taskDateStr.split('T')[0] // Remove hora se houver
        const dateParts = dateStr.split('-')
        if (dateParts.length === 3) {
          taskDate = new Date(
            parseInt(dateParts[0]),
            parseInt(dateParts[1]) - 1, // Mês é 0-indexed
            parseInt(dateParts[2])
          )
        } else {
          taskDate = new Date(taskDateStr)
        }
      } else {
        taskDate = new Date(taskDateStr)
      }
      
      const taskYear = taskDate.getFullYear()
      const taskMonth = taskDate.getMonth()
      const taskDay = taskDate.getDate()
      
      // Comparar apenas dia, mês e ano
      return (
        year === taskYear &&
        month === taskMonth &&
        day === taskDay
      )
    })
  }

  const handleDateClick = (date: Date) => {
    const tasksOnDate = getTasksForDate(date)
    setSelectedDate(date)
    setTasksForDate(tasksOnDate)
    setShowModal(true)
  }

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const monthNames = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ]

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

  const days = getDaysInMonth(currentDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <div>
      {/* Header do Calendário */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={handlePreviousMonth}
            className="p-2 hover:bg-[#f7f6f3] rounded transition-colors"
          >
            <svg
              className="w-5 h-5 text-[#37352f]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <h2 className="text-2xl font-semibold text-[#37352f]">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-[#f7f6f3] rounded transition-colors"
          >
            <svg
              className="w-5 h-5 text-[#37352f]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 text-sm text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors border border-[#e9e9e7]"
        >
          Hoje
        </button>
      </div>

      {/* Grid do Calendário */}
      <div className="bg-white border border-[#e9e9e7] rounded-lg overflow-hidden">
        {/* Dias da semana */}
        <div className="grid grid-cols-7 bg-[#f7f6f3] border-b border-[#e9e9e7]">
          {weekDays.map((day) => (
            <div
              key={day}
              className="px-4 py-2 text-xs font-semibold text-[#787774] uppercase tracking-wide text-center"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Dias do mês */}
        <div className="grid grid-cols-7">
          {days.map((date, index) => {
            if (!date) {
              return <div key={index} className="aspect-square border-r border-b border-[#e9e9e7]" />
            }

            const tasksOnDate = getTasksForDate(date)
            const isToday =
              date.getDate() === today.getDate() &&
              date.getMonth() === today.getMonth() &&
              date.getFullYear() === today.getFullYear()
            const isPast = date < today && !isToday

            return (
              <button
                key={index}
                onClick={() => handleDateClick(date)}
                className={`aspect-square border-r border-b border-[#e9e9e7] p-2 hover:bg-[#f7f6f3] transition-colors text-left ${
                  isToday ? 'bg-[#e3f2fd]' : ''
                } ${isPast ? 'opacity-60' : ''}`}
              >
                <div
                  className={`text-sm font-medium mb-1 ${
                    isToday ? 'text-[#2383e2]' : 'text-[#37352f]'
                  }`}
                >
                  {date.getDate()}
                </div>
                <div className="space-y-1">
                  {tasksOnDate.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className={`text-xs px-1.5 py-0.5 rounded truncate ${
                        task.concluida
                          ? 'bg-[#e8f5e9] text-[#2e7d32] line-through'
                          : task.prioridade === 'alta'
                          ? 'bg-[#ffebee] text-[#d32f2f]'
                          : task.prioridade === 'media'
                          ? 'bg-[#fff3e0] text-[#f57c00]'
                          : 'bg-[#e3f2fd] text-[#1976d2]'
                      }`}
                    >
                      {task.nome}
                    </div>
                  ))}
                  {tasksOnDate.length > 3 && (
                    <div className="text-xs text-[#787774]">
                      +{tasksOnDate.length - 3} mais
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedDate && (
        <CalendarModal
          date={selectedDate}
          tasks={tasksForDate}
          onClose={() => {
            setShowModal(false)
            setSelectedDate(null)
          }}
          onTaskUpdate={loadTasks}
        />
      )}
    </div>
  )
}
