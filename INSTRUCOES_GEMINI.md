# 🔑 Como Configurar a API Key do Google Gemini

## Passo 1: Obter a API Key

1. Acesse: https://makersuite.google.com/app/apikey
2. Faça login com sua conta Google
3. Clique em "Create API Key"
4. Copie a chave gerada

## Passo 2: Configurar no Projeto

1. Na raiz do projeto, crie um arquivo chamado `.env`
2. Adicione a seguinte linha:

```
VITE_GEMINI_API_KEY=sua_api_key_aqui
```

Substitua `sua_api_key_aqui` pela chave que você copiou.

## Passo 3: Reiniciar o Servidor

Após criar o arquivo `.env`, reinicie o servidor de desenvolvimento:

```bash
npm run dev
```

## ⚠️ Importante

- **NUNCA** commite o arquivo `.env` no Git
- O arquivo `.env` já está no `.gitignore` para sua proteção
- Mantenha sua API Key segura e não compartilhe publicamente

## 🚀 Uso

Após configurar, você pode:

1. Acessar a página "Ideias" na sidebar
2. Escolher entre "Carrossel Instagram" ou "Roteiro de Vídeo"
3. Digitar o tema do conteúdo
4. Clicar em "Gerar Conteúdo"
5. Copiar e usar o conteúdo gerado!


