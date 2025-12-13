import { GoogleGenerativeAI } from '@google/generative-ai'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

export const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null

export type ContentType = 'carrossel' | 'video'

export interface GenerateContentParams {
  tema: string
  tipo: ContentType
}

// Lista de modelos para tentar em ordem de preferência
// Modelos atualizados conforme documentação oficial: https://ai.google.dev/gemini-api/docs
const AVAILABLE_MODELS = [
  'gemini-2.5-flash',      // Modelo mais equilibrado (recomendado)
  'gemini-2.5-pro',        // Raciocínio avançado
  'gemini-2.5-flash-lite',  // Mais rápido e econômico
  'gemini-3-pro',          // Modelo mais inteligente
  // Fallback para modelos antigos (caso os novos não estejam disponíveis)
  'gemini-1.5-flash',
  'gemini-1.5-pro',
]

export async function generateContent({ tema, tipo }: GenerateContentParams): Promise<string> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === '') {
    throw new Error('API Key do Google Gemini não configurada. Adicione VITE_GEMINI_API_KEY no arquivo .env e reinicie o servidor.')
  }

  if (!genAI) {
    throw new Error('Erro ao inicializar o cliente Gemini. Verifique sua API Key.')
  }

  let prompt = ''

  if (tipo === 'carrossel') {
    prompt = `Você é um especialista em criação de conteúdo para Instagram. Crie um conteúdo completo para um carrossel do Instagram sobre o tema: "${tema}".

O carrossel deve ter entre 5 a 10 slides. Para cada slide, forneça:
1. Número do slide
2. Título/Headline (curto e impactante)
3. Texto principal (2-3 frases)
4. Call-to-action (se aplicável)

Formate a resposta de forma clara e organizada, separando cada slide. Use emojis quando apropriado para tornar o conteúdo mais atrativo.

Tema: ${tema}`
  } else {
    prompt = `Você é um especialista em criação de roteiros para vídeos. Crie um roteiro completo para um vídeo sobre o tema: "${tema}".

O roteiro deve incluir:
1. Introdução (gancho nos primeiros 3-5 segundos)
2. Desenvolvimento (conteúdo principal dividido em tópicos)
3. Conclusão (resumo e call-to-action)
4. Dicas de produção (iluminação, áudio, edição)

Formate a resposta de forma clara e organizada, com timestamps sugeridos. O vídeo deve ter entre 30 segundos a 3 minutos.

Tema: ${tema}`
  }

  // Tentar cada modelo até um funcionar
  let lastError: any = null
  let triedModels: string[] = []
  
  for (const modelName of AVAILABLE_MODELS) {
    triedModels.push(modelName)
    try {
      console.log(`Tentando modelo: ${modelName}`)
      const model = genAI.getGenerativeModel({ model: modelName })
      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      console.log(`✅ Modelo ${modelName} funcionou!`)
      // Se chegou aqui, funcionou!
      return text
    } catch (error: any) {
      lastError = error
      console.log(`❌ Modelo ${modelName} falhou:`, error?.message)
      
      // Se não for erro de modelo não encontrado, propagar o erro
      if (!error?.message?.includes('not found') && 
          !error?.message?.includes('404') &&
          !error?.message?.includes('is not found') &&
          !error?.message?.includes('not supported')) {
        // Erro diferente de modelo não encontrado - propagar
        throw error
      }
      
      // Se for erro de modelo não encontrado, tentar próximo modelo
      continue
    }
  }

  // Se nenhum modelo funcionou, lançar erro
  console.error('Todos os modelos falharam:', triedModels)
  console.error('Último erro:', lastError)
  
  if (lastError?.message?.includes('API_KEY') || lastError?.message?.includes('401')) {
    throw new Error('API Key inválida. Verifique se a chave está correta no arquivo .env')
  }
  if (lastError?.message?.includes('quota') || lastError?.message?.includes('limit') || lastError?.message?.includes('429')) {
    throw new Error('Limite de requisições excedido. Tente novamente mais tarde.')
  }
  if (lastError?.message?.includes('safety') || lastError?.message?.includes('blocked')) {
    throw new Error('Conteúdo bloqueado pelas políticas de segurança. Tente com outro tema.')
  }
  
  throw new Error(`Nenhum dos modelos testados funcionou (${triedModels.join(', ')}). 
  
Possíveis causas:
1. Sua API Key pode não ter acesso aos modelos do Gemini
2. Os modelos podem não estar disponíveis na sua região
3. Verifique se sua API Key está ativa em: https://makersuite.google.com/app/apikey

Último erro: ${lastError?.message || 'Erro desconhecido'}`)
}