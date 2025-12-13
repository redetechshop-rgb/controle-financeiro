import { GoogleGenerativeAI } from '@google/generative-ai'

// Você precisará adicionar sua API Key do Google Gemini
// Crie uma variável de ambiente ou adicione diretamente aqui
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

// Debug: verificar se a API key está sendo lida (apenas em desenvolvimento)
if (import.meta.env.DEV) {
  console.log('API Key configurada:', GEMINI_API_KEY ? 'Sim (primeiros 10 caracteres: ' + GEMINI_API_KEY.substring(0, 10) + '...)' : 'Não')
}

export const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null

export type ContentType = 'carrossel' | 'video'

export interface GenerateContentParams {
  tema: string
  tipo: ContentType
}

export async function generateContent({ tema, tipo }: GenerateContentParams): Promise<string> {
  // Verificar se a API key está configurada
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('API Key do Google Gemini não configurada. Adicione VITE_GEMINI_API_KEY no arquivo .env e reinicie o servidor.')
  }

  if (!genAI) {
    throw new Error('Erro ao inicializar o cliente Gemini. Verifique sua API Key.')
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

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

  try {
    const result = await model.generateContent(prompt)
    const response = await result.response
    return response.text()
  } catch (error: any) {
    console.error('Erro ao gerar conteúdo:', error)
    
    // Mensagens de erro mais específicas
    if (error?.message?.includes('API_KEY')) {
      throw new Error('API Key inválida. Verifique se a chave está correta no arquivo .env')
    }
    if (error?.message?.includes('quota') || error?.message?.includes('limit')) {
      throw new Error('Limite de requisições excedido. Tente novamente mais tarde.')
    }
    if (error?.message?.includes('safety')) {
      throw new Error('Conteúdo bloqueado pelas políticas de segurança. Tente com outro tema.')
    }
    
    throw new Error(`Erro ao gerar conteúdo: ${error?.message || 'Erro desconhecido'}`)
  }
}
