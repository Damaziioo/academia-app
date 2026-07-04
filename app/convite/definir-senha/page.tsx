'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function DefinirSenhaPage() {
  const [senha, setSenha] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (senha.length < 6) {
      setError('A senha precisa ter pelo menos 6 caracteres.')
      return
    }

    setIsPending(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password: senha })
    setIsPending(false)

    if (updateError) {
      setError(updateError.message)
      return
    }

    router.push('/portal')
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto mt-20 space-y-4 p-6">
      <h1 className="text-2xl font-bold">Bem-vinda! Defina sua senha</h1>

      <input
        type="password"
        placeholder="Nova senha (mín. 6 caracteres)"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        required
        minLength={6}
        className="border p-2 w-full rounded"
      />

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button type="submit" disabled={isPending} className="bg-black text-white p-2 w-full rounded disabled:opacity-50">
        {isPending ? 'Salvando...' : 'Definir senha e entrar'}
      </button>
    </form>
  )
}
