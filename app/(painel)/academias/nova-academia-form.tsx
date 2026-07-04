'use client'

import { useActionState } from 'react'
import { Building2 } from 'lucide-react'
import { onboardingAction, type OnboardingState } from '@/lib/actions/onboarding'

const initialState: OnboardingState = { error: null }

export default function NovaAcademiaForm() {
    const [state, formAction, isPending] = useActionState(onboardingAction, initialState)

    return (
        <form action={formAction} className="panel space-y-3.5">
            <h3 className="font-display text-lg flex items-center gap-2">
                <Building2 size={18} style={{ color: 'var(--gold)' }} />
                Cadastrar nova academia
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div>
                    <label className="field-label">Nome da academia</label>
                    <input name="nomeAcademia" required className="field-input" />
                </div>
                <div>
                    <label className="field-label">Nome do responsável (staff)</label>
                    <input name="nomeStaff" required className="field-input" />
                </div>
                <div>
                    <label className="field-label">E-mail do responsável</label>
                    <input name="email" type="email" required className="field-input" />
                </div>
            </div>

            {state.error && (
                <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(231,76,60,.12)', color: 'var(--danger)' }}>
                    {state.error}
                </p>
            )}

            {state.success && (
                <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(46,204,113,.12)', color: 'var(--success)' }}>
                    Academia criada! Convite enviado por e-mail ao responsável.
                </p>
            )}

            <button type="submit" disabled={isPending} className="btn">
                {isPending ? 'Criando...' : 'Criar academia'}
            </button>
        </form>
    )
}
