'use client'

import { useActionState } from 'react'
import { criarAlunaAction, type AlunaFormState } from '@/lib/actions/alunas'

const initialState: AlunaFormState = { error: null }

export default function NovaAlunaForm() {
  const [state, formAction, isPending] = useActionState(criarAlunaAction, initialState)

  return (
    <form action={formAction} className="border p-4 rounded space-y-3">
      <h2 className="font-semibold">Cadastrar nova aluna</h2>

      <input name="nome" placeholder="Nome" required className="border p-2 w-full rounded" />
      <input name="email" type="email" placeholder="E-mail" required className="border p-2 w-full rounded" />
      <input name="telefone" placeholder="Telefone" className="border p-2 w-full rounded" />
      <input name="data_nascimento" type="date" className="border p-2 w-full rounded" />

      {state.error && <p className="text-red-600 text-sm">{state.error}</p>}

      <button type="submit" disabled={isPending} className="bg-black text-white p-2 rounded disabled:opacity-50">
        {isPending ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}
