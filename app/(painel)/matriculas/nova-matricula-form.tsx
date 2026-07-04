'use client'

import { useActionState } from 'react'
import { ClipboardList } from 'lucide-react'
import { criarMatriculaAction, type MatriculaFormState } from '@/lib/actions/matriculas'

const initialState: MatriculaFormState = { error: null }

type Props = {
  alunas: { id: string; nome: string }[]
  planos: { id: string; nome_plano: string; periodicidade: string }[]
  academiaId?: string
}

export default function NovaMatriculaForm({ alunas, planos, academiaId }: Props) {
  const [state, formAction, isPending] = useActionState(criarMatriculaAction, initialState)

  return (
    <form action={formAction} className="panel space-y-3.5">
      <h3 className="font-display text-lg flex items-center gap-2">
        <ClipboardList size={18} style={{ color: 'var(--gold)' }} />
        Nova matrícula
      </h3>

      {academiaId && <input type="hidden" name="academia_id" value={academiaId} />}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div>
          <label className="field-label">Aluna</label>
          <select name="aluna_id" required className="field-input" defaultValue="">
            <option value="" disabled>Selecione</option>
            {alunas.map((a) => (
              <option key={a.id} value={a.id}>{a.nome}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Plano</label>
          <select name="plano_id" required className="field-input" defaultValue="">
            <option value="" disabled>Selecione</option>
            {planos.map((p) => (
              <option key={p.id} value={p.id}>{p.nome_plano} ({p.periodicidade})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Data de início</label>
          <input name="data_inicio" type="date" required className="field-input" />
        </div>
      </div>

      <p className="text-xs" style={{ color: 'var(--muted)' }}>
        A data de término é calculada automaticamente pela periodicidade do plano.
      </p>

      {state.error && (
        <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(231,76,60,.12)', color: 'var(--danger)' }}>
          {state.error}
        </p>
      )}

      <button type="submit" disabled={isPending} className="btn">
        {isPending ? 'Salvando...' : 'Matricular'}
      </button>
    </form>
  )
}
