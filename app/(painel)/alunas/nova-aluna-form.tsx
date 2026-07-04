'use client'

import { useActionState } from 'react'
import { UserPlus } from 'lucide-react'
import { criarAlunaAction, type AlunaFormState } from '@/lib/actions/alunas'

const initialState: AlunaFormState = { error: null }

export default function NovaAlunaForm({ academiaId }: { academiaId?: string }) {
  const [state, formAction, isPending] = useActionState(criarAlunaAction, initialState)

  return (
    <form action={formAction} className="panel space-y-3.5">
      <h3 className="font-display text-lg flex items-center gap-2">
        <UserPlus size={18} style={{ color: 'var(--gold)' }} />
        Cadastrar nova aluna
      </h3>

      {academiaId && <input type="hidden" name="academia_id" value={academiaId} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div>
          <label className="field-label">Nome</label>
          <input name="nome" required className="field-input" />
        </div>
        <div>
          <label className="field-label">E-mail</label>
          <input name="email" type="email" required className="field-input" />
        </div>
        <div>
          <label className="field-label">Telefone</label>
          <input name="telefone" className="field-input" />
        </div>
        <div>
          <label className="field-label">Data de nascimento</label>
          <input name="data_nascimento" type="date" className="field-input" />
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
