'use client'

import { useActionState } from 'react'
import { BadgeDollarSign } from 'lucide-react'
import { criarPlanoAction, type PlanoFormState } from '@/lib/actions/planos'

const initialState: PlanoFormState = { error: null }

export default function NovoPlanoForm({ academiaId }: { academiaId?: string }) {
  const [state, formAction, isPending] = useActionState(criarPlanoAction, initialState)

  return (
    <form action={formAction} className="panel space-y-3.5">
      <h3 className="font-display text-lg flex items-center gap-2">
        <BadgeDollarSign size={18} style={{ color: 'var(--gold)' }} />
        Cadastrar novo plano
      </h3>

      {academiaId && <input type="hidden" name="academia_id" value={academiaId} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div>
          <label className="field-label">Nome do plano</label>
          <input name="nome_plano" placeholder="Ex: Mensal" required className="field-input" />
        </div>
        <div>
          <label className="field-label">Modalidade</label>
          <input name="modalidade" placeholder="Ex: Musculação" required className="field-input" />
        </div>
        <div>
          <label className="field-label">Preço</label>
          <input name="preco" type="number" step="0.01" min="0" required className="field-input" />
        </div>
        <div>
          <label className="field-label">Periodicidade</label>
          <select name="periodicidade" required className="field-input" defaultValue="">
            <option value="" disabled>Selecione</option>
            <option value="Mensal">Mensal</option>
            <option value="Trimestral">Trimestral</option>
            <option value="Semestral">Semestral</option>
            <option value="Anual">Anual</option>
          </select>
        </div>
      </div>

      {state.error && (
        <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(231,76,60,.12)', color: 'var(--danger)' }}>
          {state.error}
        </p>
      )}

      <button type="submit" disabled={isPending} className="btn">
        {isPending ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}
