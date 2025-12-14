# 💰 App de Controle Financeiro

Um aplicativo completo de controle financeiro pessoal construído com React, TypeScript e Supabase.

## ✨ Funcionalidades

### 🔐 Autenticação
- Login e registro de usuários
- Sessão persistente
- Logout seguro

### 📊 Dashboard
- Resumo financeiro mensal
- Saldo total de todas as contas
- Receitas e despesas do mês
- Lista de contas ativas
- Transações recentes

### 💸 Transações
- Criar receitas, despesas e transferências
- Filtrar por tipo (receitas, despesas, transferências)
- Editar e excluir transações
- Transações recorrentes (diária, semanal, mensal, anual)
- Categorização automática
- Atualização automática de saldos das contas

### 🏦 Contas
- Gerenciar múltiplas contas (corrente, poupança, carteira, investimento, cartão)
- Saldo inicial configurável
- Atualização automática de saldo via transações
- Contas ativas/inativas

### 🏷️ Categorias
- Categorias personalizadas para receitas e despesas
- Ícones e cores personalizáveis
- Categorias padrão criadas automaticamente

### 📈 Orçamentos
- Criar orçamentos mensais, anuais ou personalizados
- Acompanhar gastos por categoria
- Orçamentos ativos/inativos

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
│   │   ├── Auth.tsx              # Autenticação (Login/Registro)
│   │   ├── Dashboard.tsx          # Dashboard principal
│   │   ├── Transactions.tsx      # Gerenciamento de transações
│   │   ├── Accounts.tsx          # Gerenciamento de contas
│   │   ├── Categories.tsx        # Gerenciamento de categorias
│   │   ├── Budgets.tsx           # Gerenciamento de orçamentos
│   │   └── FinanceSidebar.tsx    # Navegação lateral
│   ├── lib/
│   │   └── supabase.ts           # Configuração e tipos do Supabase
│   ├── App.tsx                   # Componente principal
│   ├── main.tsx                  # Entry point
│   └── index.css                 # Estilos globais
├── package.json
├── .env.example                  # Exemplo de variáveis de ambiente
└── README.md
```

## 🎨 Recursos Visuais

- Interface moderna e responsiva
- Cores diferentes para cada nível de prioridade
- Animações suaves
- Design mobile-first

## 🔐 Banco de Dados

O projeto usa Supabase com as seguintes tabelas:

### Tabelas Principais
- **`categories`** - Categorias de receitas e despesas
- **`accounts`** - Contas bancárias/carteiras
- **`transactions`** - Transações (receitas, despesas, transferências)
- **`budgets`** - Orçamentos e metas

### Recursos de Segurança
- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ Políticas de acesso otimizadas
- ✅ Cada usuário vê apenas seus próprios dados
- ✅ Triggers automáticos para atualização de saldos
- ✅ Funções auxiliares para cálculos financeiros

### Views e Funções
- `monthly_summary` - Resumo financeiro mensal
- `category_summary` - Resumo por categoria
- `get_user_total_balance()` - Saldo total do usuário
- `get_monthly_income()` - Receitas do mês
- `get_monthly_expenses()` - Despesas do mês
- `get_budget_progress()` - Progresso de orçamentos
- `create_default_categories()` - Cria categorias padrão

## 📝 Scripts Disponíveis

- `npm run dev` - Inicia servidor de desenvolvimento
- `npm run build` - Cria build de produção
- `npm run preview` - Preview do build de produção

## ⚙️ Configuração

1. Copie o arquivo `.env.example` para `.env`:
```bash
cp .env.example .env
```

2. As credenciais do Supabase já estão configuradas no código, mas você pode sobrescrever no `.env` se necessário.

3. Instale as dependências e inicie:
```bash
npm install
npm run dev
```

## 🎯 Funcionalidades Implementadas

✅ Sistema completo de autenticação  
✅ Dashboard com resumo financeiro  
✅ CRUD completo de transações  
✅ CRUD completo de contas  
✅ CRUD completo de categorias  
✅ CRUD completo de orçamentos  
✅ Atualização automática de saldos  
✅ Filtros e buscas  
✅ Interface responsiva e moderna  
✅ Segurança com RLS  

## 🚀 Próximas Melhorias

Possíveis melhorias futuras:
- Gráficos e relatórios visuais (Chart.js ou Recharts)
- Exportação de relatórios (PDF/Excel)
- Notificações de orçamentos
- Metas de economia
- Análise de gastos por período
- Modo escuro
- App mobile (React Native)
