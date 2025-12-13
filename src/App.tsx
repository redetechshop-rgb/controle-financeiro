import { useState, useEffect } from 'react'
import { supabase, Task, Prioridade } from './lib/supabase'
import Sidebar from './components/Sidebar'
import TaskForm from './components/TaskForm'
import TaskTable from './components/TaskTable'
import Calendar from './components/Calendar'
import IdeasPage from './components/IdeasPage'

type Page = 'lista' | 'calendario' | 'ideias'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('lista')
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<Prioridade | 'todas'>('todas')
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadTasks()
  }, [])

  useEffect(() => {
    if (currentPage === 'lista') {
      filterTasks()
    }
  }, [tasks, searchTerm, priorityFilter, currentPage])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('ordem', { ascending: true })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error)
      alert('Erro ao carregar tarefas. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const filterTasks = () => {
    let filtered = [...tasks]

    // Filtro por busca
    if (searchTerm.trim()) {
      filtered = filtered.filter((task) =>
        task.nome.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por prioridade
    if (priorityFilter !== 'todas') {
      filtered = filtered.filter((task) => task.prioridade === priorityFilter)
    }

    setFilteredTasks(filtered)
  }

  const handleCreateTask = async (
    nome: string,
    descricao: string,
    prioridade: Prioridade,
    data_vencimento?: string | null
  ) => {
    try {
      const maxOrdem = tasks.length > 0 
        ? Math.max(...tasks.map(t => t.ordem)) 
        : -1

      const { data, error } = await supabase
        .from('tasks')
        .insert([
          {
            nome,
            descricao: descricao || null,
            prioridade,
            data_vencimento: data_vencimento || null,
            ordem: maxOrdem + 1,
            concluida: false,
          },
        ])
        .select()
        .single()

      if (error) throw error
      
      // Atualizar estado imediatamente
      if (data) {
        setTasks((prevTasks) => [...prevTasks, data].sort((a, b) => a.ordem - b.ordem))
      }
      
      setShowForm(false)
    } catch (error) {
      console.error('Erro ao criar tarefa:', error)
      alert('Erro ao criar tarefa. Tente novamente.')
    }
  }

  const handleUpdateTask = async (
    id: string,
    nome: string,
    descricao: string,
    prioridade: Prioridade,
    data_vencimento?: string | null
  ) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          nome,
          descricao: descricao || null,
          prioridade,
          data_vencimento: data_vencimento || null,
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      
      // Atualizar estado imediatamente
      if (data) {
        setTasks((prevTasks) =>
          prevTasks.map((task) => (task.id === id ? data : task))
        )
      }
      
      setEditingTask(null)
      setShowForm(false)
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error)
      alert('Erro ao atualizar tarefa. Tente novamente.')
    }
  }

  const handleToggleComplete = async (task: Task) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({ concluida: !task.concluida })
        .eq('id', task.id)
        .select()
        .single()

      if (error) throw error
      
      // Atualizar estado imediatamente
      setTasks((prevTasks) =>
        prevTasks.map((t) => (t.id === task.id ? data : t))
      )
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error)
      alert('Erro ao atualizar tarefa. Tente novamente.')
    }
  }

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return
    }

    try {
      const { error } = await supabase.from('tasks').delete().eq('id', id)

      if (error) throw error
      
      // Atualizar estado imediatamente
      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id))
    } catch (error) {
      console.error('Erro ao excluir tarefa:', error)
      alert('Erro ao excluir tarefa. Tente novamente.')
    }
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowForm(true)
  }

  const handleReorder = async (newTasks: Task[]) => {
    try {
      // Atualizar a ordem de todas as tarefas
      const updates = newTasks.map((task, index) => ({
        id: task.id,
        ordem: index,
      }))

      // Fazer update em lote
      for (const update of updates) {
        const { error } = await supabase
          .from('tasks')
          .update({ ordem: update.ordem })
          .eq('id', update.id)

        if (error) throw error
      }

      setTasks(newTasks)
    } catch (error) {
      console.error('Erro ao reordenar tarefas:', error)
      alert('Erro ao reordenar tarefas. Tente novamente.')
      await loadTasks()
    }
  }

  const handleCancelForm = () => {
    setShowForm(false)
    setEditingTask(null)
  }

  const handleNewTask = () => {
    setEditingTask(null)
    setShowForm(true)
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <Sidebar
        onNewTask={handleNewTask}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      {/* Main Content */}
      <div className="flex-1 ml-64 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-8 py-6">
          {currentPage === 'lista' ? (
            <>
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-[#37352f] mb-1 flex items-center gap-2">
                      <span>📋</span>
                      Lista de Tarefas
                    </h1>
                    <p className="text-sm text-[#787774]">
                      {filteredTasks.length} {filteredTasks.length === 1 ? 'tarefa' : 'tarefas'}
                    </p>
                  </div>
                  {!showForm && (
                    <button
                      onClick={handleNewTask}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors flex items-center gap-2"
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
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                      Nova Tarefa
                    </button>
                  )}
                </div>

                {/* Filtros */}
                <div className="flex gap-4 items-center">
                  <div className="flex-1 max-w-md">
                    <div className="relative">
                      <svg
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#9b9a97]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm text-[#37352f] bg-[#f7f6f3] border border-[#e9e9e7] rounded hover:bg-[#e9e9e7] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-transparent"
                        placeholder="Buscar tarefas..."
                      />
                    </div>
                  </div>
                  <div className="w-48">
                    <select
                      value={priorityFilter}
                      onChange={(e) =>
                        setPriorityFilter(e.target.value as Prioridade | 'todas')
                      }
                      className="w-full px-4 py-2 text-sm text-[#37352f] bg-[#f7f6f3] border border-[#e9e9e7] rounded hover:bg-[#e9e9e7] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-transparent"
                    >
                      <option value="todas">Todas as prioridades</option>
                      <option value="alta">Alta</option>
                      <option value="media">Média</option>
                      <option value="baixa">Baixa</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Formulário */}
              {showForm && (
                <TaskForm
                  onSubmit={
                    editingTask
                      ? (nome, descricao, prioridade, data_vencimento) =>
                          handleUpdateTask(
                            editingTask.id,
                            nome,
                            descricao,
                            prioridade,
                            data_vencimento
                          )
                      : handleCreateTask
                  }
                  onCancel={handleCancelForm}
                  initialNome={editingTask?.nome || ''}
                  initialDescricao={editingTask?.descricao || ''}
                  initialPrioridade={editingTask?.prioridade || 'media'}
                  initialDataVencimento={editingTask?.data_vencimento || null}
                  submitLabel={editingTask ? 'Salvar Alterações' : 'Criar Tarefa'}
                />
              )}

              {/* Tabela de Tarefas */}
              {loading ? (
                <div className="text-center py-16">
                  <div className="text-[#787774] text-sm">Carregando tarefas...</div>
                </div>
              ) : (
                <TaskTable
                  tasks={filteredTasks}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onReorder={handleReorder}
                  onToggleComplete={handleToggleComplete}
                />
              )}
            </>
          ) : currentPage === 'calendario' ? (
            <Calendar key={currentPage} refreshTrigger={Date.now()} />
          ) : (
            <IdeasPage 
              onTaskCreated={() => {
                // Recarregar tarefas e navegar para a lista
                loadTasks()
                setCurrentPage('lista')
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App