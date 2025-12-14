# 🔧 Troubleshooting - Problemas com Git

## Problemas Comuns e Soluções

### 1. Erro: "nothing to commit, working tree clean"

**Causa:** Não há alterações para commitar.

**Solução:**
```bash
# Verifique se há arquivos modificados
git status

# Se não houver nada, você pode:
# - Fazer alterações nos arquivos
# - Ou verificar se os arquivos estão no .gitignore
```

### 2. Erro ao tentar commitar arquivos ignorados

**Causa:** Tentando commitar arquivos que estão no `.gitignore` (como `.env`).

**Solução:**
```bash
# Verifique quais arquivos estão sendo ignorados
git status --ignored

# Se você realmente precisa commitar um arquivo ignorado:
git add -f arquivo.txt
```

### 3. Erro no push: "Permission denied" ou "Authentication failed"

**Causa:** Problema de autenticação com GitHub.

**Solução:**
```bash
# Verifique a URL do remote
git remote -v

# Se estiver usando HTTPS, você pode precisar de um Personal Access Token
# Ou configure SSH:
git remote set-url origin git@github.com:redetechshop-rgb/app-lista-tarefas.git
```

### 4. Erro: "fatal: not a git repository"

**Causa:** Não está em um diretório Git.

**Solução:**
```bash
# Certifique-se de estar na raiz do projeto
cd C:\Users\lucas\Desktop\projeto-todo-final
```

### 5. Erro: Mensagem de commit muito longa ou com caracteres especiais

**Causa:** Mensagem de commit inválida.

**Solução:**
```bash
# Use mensagens curtas e sem caracteres especiais
git commit -m "ui: ajusta stroke do input"

# Evite:
# - Mensagens muito longas
# - Caracteres especiais como: @, #, $, etc.
# - Aspas não fechadas
```

### 6. Verificar se há problemas de configuração

```bash
# Verificar configuração do usuário
git config user.name
git config user.email

# Se não estiver configurado:
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

## Fluxo Correto de Commit

```bash
# 1. Verificar status
git status

# 2. Adicionar arquivos
git add .

# 3. Verificar o que será commitado
git status

# 4. Fazer commit
git commit -m "tipo: descrição curta"

# 5. Push
git push
```

## Tipos de Commit (Conventional Commits)

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `ui:` Alterações na interface
- `refactor:` Refatoração de código
- `docs:` Documentação
- `style:` Formatação, espaços, etc.
- `test:` Testes
- `chore:` Tarefas de manutenção

## Se Nada Funcionar

1. **Copie a mensagem de erro completa** e compartilhe
2. **Verifique o log do Git:**
   ```bash
   git log --oneline -10
   ```
3. **Verifique se há conflitos:**
   ```bash
   git status
   ```
4. **Tente fazer um commit simples:**
   ```bash
   echo "test" > test.txt
   git add test.txt
   git commit -m "test: commit de teste"
   git reset HEAD~1
   del test.txt
   ```



