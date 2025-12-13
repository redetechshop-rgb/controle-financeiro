import { useState } from 'react'
import { generateContent, ContentType } from '../lib/gemini'

export default function IdeasPage() {
  const [tema, setTema] = useState('')
  const [tipo, setTipo] = useState<ContentType>('carrossel')
  const [conteudoGerado, setConteudoGerado] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!tema.trim()) {
      setError('Por favor, insira um tema')
      return
    }

    setLoading(true)
    setError(null)
    setConteudoGerado('')

    // Verificar se a API key está configurada antes de tentar
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey || apiKey.trim() === '') {
      setError('API Key não encontrada. Verifique se o arquivo .env está na raiz do projeto e reinicie o servidor (Ctrl+C e depois npm run dev)')
      setLoading(false)
      return
    }

    try {
      const resultado = await generateContent({ tema: tema.trim(), tipo })
      setConteudoGerado(resultado)
      setError(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao gerar conteúdo'
      setError(errorMessage)
      console.error('Erro detalhado:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(conteudoGerado)
    alert('Conteúdo copiado para a área de transferência!')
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
          Crie conteúdo para carrosséis do Instagram ou roteiros para vídeos
        </p>
      </div>

      {/* Formulário */}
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
          <div className="mt-4 p-3 bg-[#ffebee] border border-[#d32f2f] rounded text-sm text-[#d32f2f]">
            {error}
          </div>
        )}
      </div>

      {/* Resultado */}
      {conteudoGerado && (
        <div className="bg-white border border-[#e9e9e7] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[#37352f]">
              {tipo === 'carrossel' ? '📱 Conteúdo do Carrossel' : '🎥 Roteiro do Vídeo'}
            </h2>
            <button
              onClick={handleCopy}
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
          </div>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-[#37352f] text-sm leading-relaxed">
              {conteudoGerado}
            </div>
          </div>
        </div>
      )}

      {/* Instruções */}
      {!conteudoGerado && !loading && (
        <div className="bg-[#f7f6f3] border border-[#e9e9e7] rounded-lg p-6">
          <h3 className="text-sm font-semibold text-[#37352f] mb-2">💡 Como usar:</h3>
          <ul className="text-sm text-[#787774] space-y-1 list-disc list-inside">
            <li>Escolha o tipo de conteúdo (Carrossel ou Vídeo)</li>
            <li>Digite o tema sobre o qual deseja criar conteúdo</li>
            <li>Clique em "Gerar Conteúdo" e aguarde a IA criar o conteúdo</li>
            <li>Copie o resultado e use em suas redes sociais</li>
          </ul>
          <div className="mt-4 p-3 bg-[#fff3e0] border border-[#f57c00] rounded text-xs text-[#f57c00]">
            <strong>⚠️ Importante:</strong> Você precisa configurar a API Key do Google Gemini. 
            Crie um arquivo <code className="bg-white px-1 rounded">.env</code> na raiz do projeto 
            e adicione: <code className="bg-white px-1 rounded">VITE_GEMINI_API_KEY=sua_api_key_aqui</code>
          </div>
        </div>
      )}
    </div>
  )
}
