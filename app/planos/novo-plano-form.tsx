'use client'

import { useActionState } from 'react'
import { criarPlanoAction, type PlanoFormState } from '@/lib/actions/planos'

const initialState: PlanoFormState = { error: null }

export default function NovoPlanoForm() {
  const [state, formAction, isPending] = useActionState(criarPlanoAction, initialState)

  return (
    <form action={formAction} className="border p-4 rounded space-y-3">
      <h2 className="font-semibold">Cadastrar novo plano</h2>

      <input name="nome_plano" placeholder="Nome do plano (ex: Mensal)" required className="border p-2 w-full rounded" />
      <input name="modalidade" placeholder="Modalidade (ex: Musculação)" required className="border p-2 w-full rounded" />
      <input name="preco" type="number" step="0.01" min="0" placeholder="Preço" required className="border p-2 w-full rounded" />

      <select name="periodicidade" required className="border p-2 w-full rounded" defaultValue="">
        <option value="" disabled>Periodicidade</option>
        <option value="Mensal">Mensal</option>
        <option value="Trimestral">Trimestral</option>
        <option value="Semestral">Semestral</option>
        <option value="Anual">Anual</option>
      </select>

      {state.error && <p className="text-red-600 text-sm">{state.error}</p>}

      <button type="submit" disabled={isPending} className="bg-black text-white p-2 rounded disabled:opacity-50">
        {isPending ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}
