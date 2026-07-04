'use client'

import { useActionState } from 'react'
import { criarMatriculaAction, type MatriculaFormState } from '@/lib/actions/matriculas'

const initialState: MatriculaFormState = { error: null }

type Props = {
  alunas: { id: string; nome: string }[]
  planos: { id: string; nome_plano: string; periodicidade: string }[]
}

export default function NovaMatriculaForm({ alunas, planos }: Props) {
  const [state, formAction, isPending] = useActionState(criarMatriculaAction, initialState)

  return (
    <form action={formAction} className="border p-4 rounded space-y-3">
      <h2 className="font-semibold">Nova matrícula</h2>

      <select name="aluna_id" required className="border p-2 w-full rounded" defaultValue="">
        <option value="" disabled>Selecione a aluna</option>
        {alunas.map((a) => (
          <option key={a.id} value={a.id}>{a.nome}</option>
        ))}
      </select>

      <select name="plano_id" required className="border p-2 w-full rounded" defaultValue="">
        <option value="" disabled>Selecione o plano</option>
        {planos.map((p) => (
          <option key={p.id} value={p.id}>{p.nome_plano} ({p.periodicidade})</option>
        ))}
      </select>

      <input name="data_inicio" type="date" required className="border p-2 w-full rounded" />

      <p className="text-xs text-gray-500">A data de término é calculada automaticamente pela periodicidade do plano.</p>

      {state.error && <p className="text-red-600 text-sm">{state.error}</p>}

      <button type="submit" disabled={isPending} className="bg-black text-white p-2 rounded disabled:opacity-50">
        {isPending ? 'Salvando...' : 'Matricular'}
      </button>
    </form>
  )
}
