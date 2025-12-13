# 📝 App de Lista de Tarefas

Um aplicativo moderno de gerenciamento de tarefas construído com React, TypeScript e Supabase.

## ✨ Funcionalidades

- ✅ Criar tarefas com nome, descrição e nível de prioridade
- 🔍 Pesquisar tarefas por nome
- 🎯 Filtrar tarefas por prioridade (Baixa, Média, Alta)
- ✏️ Editar tarefas existentes
- 🗑️ Excluir tarefas
- 🔄 Reordenar tarefas arrastando e soltando (drag and drop)

## 🚀 Como começar

### Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

### Instalação

1. Instale as dependências:

```bash
npm install
```

2. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

3. Abra o navegador em `http://localhost:5173`

## 🛠️ Tecnologias

- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool
- **Tailwind CSS** - Estilização
- **Supabase** - Backend e banco de dados
- **@dnd-kit** - Drag and drop para reordenação

## 📦 Estrutura do Projeto

```
projeto-todo-final/
├── src/
│   ├── components/
│   │   ├── TaskForm.tsx      # Formulário de criação/edição
│   │   ├── TaskItem.tsx      # Item individual da lista
│   │   └── TaskList.tsx      # Lista com drag and drop
│   ├── lib/
│   │   └── supabase.ts       # Configuração do Supabase
│   ├── App.tsx               # Componente principal
│   ├── main.tsx              # Entry point
│   └── index.css             # Estilos globais
├── package.json
└── README.md
```

## 🎨 Recursos Visuais

- Interface moderna e responsiva
- Cores diferentes para cada nível de prioridade
- Animações suaves
- Design mobile-first

## 🔐 Banco de Dados

O projeto usa Supabase com uma tabela `tasks` contendo:
- `id` (UUID)
- `nome` (TEXT)
- `descricao` (TEXT, opcional)
- `prioridade` (TEXT: 'baixa', 'media', 'alta')
- `ordem` (INTEGER) - para reordenação
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 📝 Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Cria build de produção
- `npm run preview` - Preview do build de produção

## 🎯 Próximos Passos

Possíveis melhorias futuras:
- Autenticação de usuários
- Categorias/tags para tarefas
- Data de vencimento
- Notificações
- Modo escuro
- Exportar/importar tarefas
