'use client'

import { useActionState } from 'react'
import { onboardingAction, type OnboardingState } from '@/lib/actions/onboarding'

const initialState: OnboardingState = { error: null }

export default function NovaAcademiaForm() {
    const [state, formAction, isPending] = useActionState(onboardingAction, initialState)

    return (
        <form action={formAction} className="border p-4 rounded space-y-3">
            <h2 className="font-semibold">Cadastrar nova academia</h2>

            <input name="nomeAcademia" placeholder="Nome da academia" required className="border p-2 w-full rounded" />
            <input name="nomeStaff" placeholder="Nome do responsável (staff)" required className="border p-2 w-full rounded" />
            <input name="email" type="email" placeholder="E-mail do responsável" required className="border p-2 w-full rounded" />

            {state.error && <p className="text-red-600 text-sm">{state.error}</p>}
            {state.success && <p className="text-green-600 text-sm">Academia criada! Convite enviado por e-mail.</p>}

            <button type="submit" disabled={isPending} className="bg-black text-white p-2 rounded disabled:opacity-50">
                {isPending ? 'Criando...' : 'Criar academia'}
            </button>
        </form>
    )
}
