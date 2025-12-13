type Page = 'lista' | 'calendario' | 'ideias'

interface SidebarProps {
  onNewTask: () => void
  currentPage: Page
  onPageChange: (page: Page) => void
}

export default function Sidebar({
  onNewTask,
  currentPage,
  onPageChange,
}: SidebarProps) {
  return (
    <div className="w-64 bg-[#f7f6f3] border-r border-[#e9e9e7] h-screen fixed left-0 top-0 overflow-y-auto">
      <div className="p-3">
        {/* Workspace Header */}
        <div className="px-2 py-1.5 mb-2">
          <div className="text-sm font-semibold text-[#37352f] truncate">
            Lista de Tarefas
          </div>
        </div>

        {/* Search */}
        <div className="mb-2">
          <button className="w-full px-2 py-1.5 text-left text-sm text-[#787774] hover:bg-[#e9e9e7] rounded flex items-center gap-2 group">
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <span>Buscar</span>
          </button>
        </div>

        {/* Updates */}
        <div className="mb-2">
          <button className="w-full px-2 py-1.5 text-left text-sm text-[#37352f] hover:bg-[#e9e9e7] rounded flex items-center gap-2">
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
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>Atualizações</span>
          </button>
        </div>

        {/* Settings */}
        <div className="mb-4">
          <button className="w-full px-2 py-1.5 text-left text-sm text-[#37352f] hover:bg-[#e9e9e7] rounded flex items-center gap-2">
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
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>Configurações</span>
          </button>
        </div>

        {/* Divider */}
        <div className="border-t border-[#e9e9e7] my-2"></div>

        {/* New Page Button */}
        <div className="mb-4">
          <button
            onClick={onNewTask}
            className="w-full px-2 py-1.5 text-left text-sm text-[#37352f] hover:bg-[#e9e9e7] rounded flex items-center gap-2 font-medium"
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
            <span>Nova Tarefa</span>
          </button>
        </div>

        {/* Pages Section */}
        <div className="mb-2">
          <div className="px-2 py-1 text-xs font-semibold text-[#787774] uppercase tracking-wide">
            Páginas
          </div>
        </div>

        {/* Task List Page */}
        <div className="mb-1">
          <button
            onClick={() => onPageChange('lista')}
            className={`w-full px-2 py-1.5 text-left text-sm rounded flex items-center gap-2 ${
              currentPage === 'lista'
                ? 'bg-[#e9e9e7] text-[#37352f] font-medium'
                : 'text-[#37352f] hover:bg-[#e9e9e7]'
            }`}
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <span>Lista de Tarefas</span>
          </button>
        </div>

        {/* Calendar Page */}
        <div className="mb-1">
          <button
            onClick={() => onPageChange('calendario')}
            className={`w-full px-2 py-1.5 text-left text-sm rounded flex items-center gap-2 ${
              currentPage === 'calendario'
                ? 'bg-[#e9e9e7] text-[#37352f] font-medium'
                : 'text-[#37352f] hover:bg-[#e9e9e7]'
            }`}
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span>Calendário</span>
          </button>
        </div>

        {/* Ideas Page */}
        <div className="mb-1">
          <button
            onClick={() => onPageChange('ideias')}
            className={`w-full px-2 py-1.5 text-left text-sm rounded flex items-center gap-2 ${
              currentPage === 'ideias'
                ? 'bg-[#e9e9e7] text-[#37352f] font-medium'
                : 'text-[#37352f] hover:bg-[#e9e9e7]'
            }`}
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
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
            <span>Ideias</span>
          </button>
        </div>
      </div>
    </div>
  )
}
