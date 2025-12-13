import { useState, useEffect } from 'react'
import { generateContent, ContentType } from '../lib/gemini'
import { supabase, Prioridade, Idea } from '../lib/supabase'

interface IdeasPageProps {
  onTaskCreated?: () => void
}

export default function IdeasPage({ onTaskCreated }: IdeasPageProps = {}) {
  const [tema, setTema] = useState('')
  const [tipo, setTipo] = useState<ContentType>('carrossel')
  const [conteudoGerado, setConteudoGerado] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [taskNome, setTaskNome] = useState('')
  const [taskDataVencimento, setTaskDataVencimento] = useState('')
  const [taskPrioridade, setTaskPrioridade] = useState<Prioridade>('media')
  const [creatingTask, setCreatingTask] = useState(false)
  
  // Estados para gerenciar ideias salvas
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [loadingIdeas, setLoadingIdeas] = useState(true)
  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null)
  const [editingContent, setEditingContent] = useState<string>('')
  const [savingIdea, setSavingIdea] = useState<string | null>(null)
  const [deletingIdea, setDeletingIdea] = useState<string | null>(null)

  // Carregar ideias salvas
  useEffect(() => {
    loadIdeas()
  }, [])

  const loadIdeas = async () => {
    try {
      setLoadingIdeas(true)
      const { data, error } = await supabase
        .from('ideas')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setIdeas(data || [])
    } catch (err) {
      console.error('Erro ao carregar ideias:', err)
      setError('Erro ao carregar ideias salvas')
    } finally {
      setLoadingIdeas(false)
    }
  }

  const handleGenerate = async () => {
    if (!tema.trim()) {
      setError('Por favor, insira um tema')
      return
    }

    setLoading(true)
    setError(null)
    setConteudoGerado('')

    try {
      const resultado = await generateContent({ tema: tema.trim(), tipo })
      setConteudoGerado(resultado)
      setError(null)
      
      // Salvar automaticamente no banco
      await saveIdea(tema.trim(), tipo, resultado)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar conteúdo'
      setError(errorMessage)
      console.error('Erro detalhado:', err)
    } finally {
      setLoading(false)
    }
  }

  const saveIdea = async (tema: string, tipo: ContentType, conteudo: string) => {
    try {
      const { data, error } = await supabase
        .from('ideas')
        .insert([
          {
            tema,
            tipo,
            conteudo,
          },
        ])
        .select()
        .single()

      if (error) throw error
      
      // Adicionar à lista de ideias
      if (data) {
        setIdeas((prev) => [data, ...prev])
      }
    } catch (err) {
      console.error('Erro ao salvar ideia:', err)
      // Não mostrar erro para o usuário, pois o conteúdo já foi gerado
    }
  }

  const handleStartEdit = (idea: Idea) => {
    setEditingIdeaId(idea.id)
    setEditingContent(idea.conteudo)
  }

  const handleCancelEdit = () => {
    setEditingIdeaId(null)
    setEditingContent('')
  }

  const handleSaveEdit = async (ideaId: string) => {
    if (!editingContent.trim()) {
      setError('O conteúdo não pode estar vazio')
      return
    }

    setSavingIdea(ideaId)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('ideas')
        .update({
          conteudo: editingContent.trim(),
        })
        .eq('id', ideaId)
        .select()
        .single()

      if (error) throw error

      // Atualizar na lista
      if (data) {
        setIdeas((prev) =>
          prev.map((idea) => (idea.id === ideaId ? data : idea))
        )
      }

      setEditingIdeaId(null)
      setEditingContent('')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao salvar alterações'
      setError(errorMessage)
      console.error('Erro ao salvar ideia:', err)
    } finally {
      setSavingIdea(null)
    }
  }

  const handleDeleteIdea = async (ideaId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta ideia?')) {
      return
    }

    setDeletingIdea(ideaId)
    setError(null)

    try {
      const { error } = await supabase
        .from('ideas')
        .delete()
        .eq('id', ideaId)

      if (error) throw error

      // Remover da lista
      setIdeas((prev) => prev.filter((idea) => idea.id !== ideaId))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao excluir ideia'
      setError(errorMessage)
      console.error('Erro ao excluir ideia:', err)
    } finally {
      setDeletingIdea(null)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Conteúdo copiado para a área de transferência!')
  }

  const handleTransformToTask = (conteudo: string, tema: string, tipo: ContentType) => {
    setConteudoGerado(conteudo)
    setTaskNome(tipo === 'carrossel' ? `Carrossel: ${tema}` : `Roteiro: ${tema}`)
    setShowTaskModal(true)
  }

  const handleCreateTask = async () => {
    if (!taskNome.trim()) {
      setError('Por favor, insira um nome para a tarefa')
      return
    }

    setCreatingTask(true)
    setError(null)

    try {
      // Obter a ordem máxima das tarefas existentes
      const { data: existingTasks, error: fetchError } = await supabase
        .from('tasks')
        .select('ordem')
        .order('ordem', { ascending: false })
        .limit(1)

      if (fetchError) throw fetchError

      const maxOrdem = existingTasks && existingTasks.length > 0 
        ? existingTasks[0].ordem 
        : -1

      // Criar a tarefa
      const { data, error: createError } = await supabase
        .from('tasks')
        .insert([
          {
            nome: taskNome.trim(),
            descricao: conteudoGerado,
            prioridade: taskPrioridade,
            data_vencimento: taskDataVencimento || null,
            ordem: maxOrdem + 1,
            concluida: false,
          },
        ])
        .select()
        .single()

      if (createError) throw createError

      // Sucesso!
      setShowTaskModal(false)
      setTaskNome('')
      setTaskDataVencimento('')
      setTaskPrioridade('media')
      setError(null)
      
      // Chamar callback se fornecido (vai recarregar tarefas e navegar para lista)
      if (onTaskCreated) {
        onTaskCreated()
      } else {
        alert('✅ Tarefa criada com sucesso!')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar tarefa'
      setError(errorMessage)
      console.error('Erro ao criar tarefa:', err)
    } finally {
      setCreatingTask(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#37352f] mb-1 flex items-center gap-2">
          <span>💡</span>
          Gerador de Ideias
        </h1>
        <p className="text-sm text-[#787774]">
          Crie conteúdo para carrosséis do Instagram ou roteiros para vídeos usando IA
        </p>
      </div>

      {/* Formulário de Geração */}
      <div className="bg-white border border-[#e9e9e7] rounded-lg p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-[#37352f] mb-2">
            Tipo de Conteúdo
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="carrossel"
                checked={tipo === 'carrossel'}
                onChange={(e) => setTipo(e.target.value as ContentType)}
                className="w-4 h-4 text-[#2383e2] border-[#e9e9e7] focus:ring-[#2383e2]"
              />
              <span className="text-sm text-[#37352f]">📱 Carrossel Instagram</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="video"
                checked={tipo === 'video'}
                onChange={(e) => setTipo(e.target.value as ContentType)}
                className="w-4 h-4 text-[#2383e2] border-[#e9e9e7] focus:ring-[#2383e2]"
              />
              <span className="text-sm text-[#37352f]">🎥 Roteiro de Vídeo</span>
            </label>
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="tema" className="block text-sm font-medium text-[#37352f] mb-2">
            Tema do Conteúdo
          </label>
          <input
            type="text"
            id="tema"
            value={tema}
            onChange={(e) => setTema(e.target.value)}
            className="w-full px-3 py-2 text-[#37352f] bg-white border border-[#e9e9e7] rounded focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2] text-base font-medium placeholder:text-[#9b9a97]"
            placeholder="Ex: Dicas de produtividade, Marketing digital, Receitas saudáveis..."
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !loading) {
                handleGenerate()
              }
            }}
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !tema.trim()}
          className="w-full px-4 py-3 text-sm font-medium text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Gerando conteúdo...
            </>
          ) : (
            <>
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
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Gerar Conteúdo
            </>
          )}
        </button>

        {error && (
          <div className="mt-4 p-3 bg-[#ffebee] border border-[#d32f2f] rounded text-sm text-[#d32f2f] whitespace-pre-line">
            {error}
          </div>
        )}
      </div>

      {/* Resultado Recente */}
      {conteudoGerado && (
        <div className="bg-white border border-[#e9e9e7] rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[#37352f]">
              {tipo === 'carrossel' ? '📱 Conteúdo do Carrossel' : '🎥 Roteiro do Vídeo'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopy(conteudoGerado)}
                className="px-4 py-2 text-sm text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors border border-[#e9e9e7] flex items-center gap-2"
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
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Copiar
              </button>
              <button
                onClick={() => handleTransformToTask(conteudoGerado, tema, tipo)}
                className="px-4 py-2 text-sm text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors flex items-center gap-2"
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
                Transformar em Tarefa
              </button>
            </div>
          </div>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-[#37352f] text-sm leading-relaxed">
              {conteudoGerado}
            </div>
          </div>
        </div>
      )}

      {/* Lista de Ideias Salvas */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-[#37352f]">
            💾 Ideias Salvas
          </h2>
          {ideas.length > 0 && (
            <span className="text-sm text-[#787774]">
              {ideas.length} {ideas.length === 1 ? 'ideia' : 'ideias'}
            </span>
          )}
        </div>

        {loadingIdeas ? (
          <div className="text-center py-8">
            <div className="text-[#787774] text-sm">Carregando ideias...</div>
          </div>
        ) : ideas.length === 0 ? (
          <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg p-8 text-center">
            <p className="text-[#787774] text-sm">
              Nenhuma ideia salva ainda. Gere uma ideia acima para começar!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ideas.map((idea) => (
              <div
                key={idea.id}
                className="bg-white border border-[#e9e9e7] rounded-lg p-5 hover:shadow-md transition-shadow"
              >
                {/* Header do Card */}
                <div className="mb-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-[#37352f] mb-1">
                        {idea.tema}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-[#787774]">
                        <span>
                          {idea.tipo === 'carrossel' ? '📱 Carrossel' : '🎥 Vídeo'}
                        </span>
                        <span>•</span>
                        <span>{formatDate(idea.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conteúdo Editável */}
                {editingIdeaId === idea.id ? (
                  <div className="mb-4">
                    <textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="w-full px-3 py-2 text-[#37352f] bg-white border border-[#e9e9e7] rounded focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2] text-sm resize-none placeholder:text-[#9b9a97] min-h-[200px] font-normal"
                      placeholder="Edite o conteúdo aqui..."
                      rows={8}
                    />
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleSaveEdit(idea.id)}
                        disabled={savingIdea === idea.id || !editingContent.trim()}
                        className="px-3 py-1.5 text-xs text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        {savingIdea === idea.id ? (
                          <>
                            <svg
                              className="animate-spin h-3 w-3"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Salvando...
                          </>
                        ) : (
                          'Salvar'
                        )}
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        disabled={savingIdea === idea.id}
                        className="px-3 py-1.5 text-xs text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4">
                    <div className="whitespace-pre-wrap text-[#37352f] text-sm leading-relaxed max-h-[200px] overflow-y-auto">
                      {idea.conteudo}
                    </div>
                  </div>
                )}

                {/* Botões de Ação */}
                {editingIdeaId !== idea.id && (
                  <div className="flex items-center gap-2 pt-3 border-t border-[#e9e9e7]">
                    <button
                      onClick={() => handleStartEdit(idea)}
                      className="flex-1 px-3 py-2 text-xs text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors border border-[#e9e9e7] flex items-center justify-center gap-1"
                    >
                      <svg
                        className="w-3 h-3"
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
                      Editar
                    </button>
                    <button
                      onClick={() => handleCopy(idea.conteudo)}
                      className="px-3 py-2 text-xs text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors border border-[#e9e9e7] flex items-center gap-1"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleTransformToTask(idea.conteudo, idea.tema, idea.tipo)}
                      className="px-3 py-2 text-xs text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors flex items-center gap-1"
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteIdea(idea.id)}
                      disabled={deletingIdea === idea.id}
                      className="px-3 py-2 text-xs text-[#d32f2f] hover:bg-[#ffebee] rounded transition-colors border border-[#d32f2f] disabled:opacity-50"
                    >
                      {deletingIdea === idea.id ? (
                        <svg
                          className="animate-spin h-3 w-3"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      ) : (
                        <svg
                          className="w-3 h-3"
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
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para criar tarefa */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 border border-[#e9e9e7]">
            <h2 className="text-xl font-semibold text-[#37352f] mb-6">
              Transformar em Tarefa
            </h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-[#37352f] mb-2">
                Nome da Tarefa
              </label>
              <input
                type="text"
                value={taskNome}
                onChange={(e) => setTaskNome(e.target.value)}
                className="w-full px-3 py-2 text-[#37352f] bg-white border border-[#e9e9e7] rounded focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2] text-base font-medium placeholder:text-[#9b9a97]"
                placeholder="Nome da tarefa"
                required
                autoFocus
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs font-medium text-[#787774] mb-2 uppercase tracking-wide">
                Data de Vencimento (Opcional)
              </label>
              <input
                type="date"
                value={taskDataVencimento}
                onChange={(e) => setTaskDataVencimento(e.target.value)}
                className="w-full px-3 py-2 text-sm text-[#37352f] bg-white border border-[#e9e9e7] rounded hover:bg-[#f7f6f3] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-[#2383e2]"
              />
            </div>

            <div className="mb-6">
              <label className="block text-xs font-medium text-[#787774] mb-2 uppercase tracking-wide">
                Prioridade
              </label>
              <select
                value={taskPrioridade}
                onChange={(e) => setTaskPrioridade(e.target.value as Prioridade)}
                className="w-full px-3 py-2 text-sm text-[#37352f] bg-[#f7f6f3] border border-[#e9e9e7] rounded hover:bg-[#e9e9e7] focus:outline-none focus:ring-2 focus:ring-[#2383e2] focus:border-transparent"
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>
            </div>

            <div className="mb-4 p-3 bg-[#f7f6f3] border border-[#e9e9e7] rounded text-xs text-[#787774]">
              <strong>Descrição:</strong> O conteúdo gerado será salvo como descrição da tarefa.
            </div>

            {error && (
              <div className="mb-4 p-3 bg-[#ffebee] border border-[#d32f2f] rounded text-sm text-[#d32f2f]">
                {error}
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowTaskModal(false)
                  setError(null)
                }}
                disabled={creatingTask}
                className="px-4 py-2 text-sm text-[#37352f] hover:bg-[#f7f6f3] rounded transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateTask}
                disabled={creatingTask || !taskNome.trim()}
                className="px-4 py-2 text-sm text-white bg-[#2383e2] hover:bg-[#1a6bc7] rounded transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {creatingTask ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Criando...
                  </>
                ) : (
                  'Criar Tarefa'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
