import { useState, useEffect } from 'react'
import { supabase, Task, Prioridade } from './lib/supabase'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'

function App() {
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
    filterTasks()
  }, [tasks, searchTerm, priorityFilter])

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
    prioridade: Prioridade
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
            ordem: maxOrdem + 1,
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
    prioridade: Prioridade
  ) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({
          nome,
          descricao: descricao || null,
          prioridade,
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

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            📝 Lista de Tarefas
          </h1>
          <p className="text-white/80">
            Organize suas tarefas com facilidade
          </p>
        </header>

        {/* Filtros e Busca */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="search"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                🔍 Pesquisar por nome
              </label>
              <input
                type="text"
                id="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Digite o nome da tarefa..."
              />
            </div>
            <div>
              <label
                htmlFor="priority"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                🎯 Filtrar por prioridade
              </label>
              <select
                id="priority"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as Prioridade | 'todas')
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="todas">Todas</option>
                <option value="alta">Alta</option>
                <option value="media">Média</option>
                <option value="baixa">Baixa</option>
              </select>
            </div>
          </div>
        </div>

        {/* Botão para criar nova tarefa */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full md:w-auto mb-6 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-lg"
          >
            + Nova Tarefa
          </button>
        )}

        {/* Formulário */}
        {showForm && (
          <TaskForm
            onSubmit={
              editingTask
                ? (nome, descricao, prioridade) =>
                    handleUpdateTask(editingTask.id, nome, descricao, prioridade)
                : handleCreateTask
            }
            onCancel={handleCancelForm}
            initialNome={editingTask?.nome || ''}
            initialDescricao={editingTask?.descricao || ''}
            initialPrioridade={editingTask?.prioridade || 'media'}
            submitLabel={editingTask ? 'Salvar Alterações' : 'Criar Tarefa'}
          />
        )}

        {/* Lista de tarefas */}
        {loading ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-lg">
            <p className="text-gray-500">Carregando tarefas...</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Tarefas ({filteredTasks.length})
            </h2>
            <TaskList
              tasks={filteredTasks}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onReorder={handleReorder}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
