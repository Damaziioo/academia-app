'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { loginAction, type LoginFormState } from '@/lib/actions/auth'

const initialState: LoginFormState = { error: null }

export default function LoginPage() {
    const [state, formAction, isPending] = useActionState(loginAction, initialState)

    return (
        <form action={formAction} className="max-w-md mx-auto mt-20 space-y-4 p-6">
            <h1 className="text-2xl font-bold">Entrar</h1>

            <input name="email" type="email" placeholder="E-mail" required className="border p-2 w-full rounded" />
            <input name="senha" type="password" placeholder="Senha" required className="border p-2 w-full rounded" />

            {state.error && <p className="text-red-600 text-sm">{state.error}</p>}

            <button type="submit" disabled={isPending} className="bg-black text-white p-2 w-full rounded disabled:opacity-50">
                {isPending ? 'Entrando...' : 'Entrar'}
            </button>

            <p className="text-sm text-gray-500 text-center">
                Ainda não tem uma academia cadastrada?{' '}
                <Link href="/onboarding" className="underline">Criar academia</Link>
            </p>
        </form>
    )
}
