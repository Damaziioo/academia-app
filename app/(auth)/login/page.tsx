'use client'

import { useActionState } from 'react'
import { LogIn } from 'lucide-react'
import { loginAction, type LoginFormState } from '@/lib/actions/auth'

const initialState: LoginFormState = { error: null }

export default function LoginPage() {
    const [state, formAction, isPending] = useActionState(loginAction, initialState)

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{ background: 'var(--bg)' }}
        >
            <div className="w-full max-w-[380px]">
                {/* Logo / marca */}
                <div className="flex flex-col items-center gap-3 mb-8">
                    <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ background: 'linear-gradient(135deg, var(--gold), #9a7d1e)' }}
                    >
                        🏋️
                    </div>
                    <h1 className="font-display text-2xl text-center leading-tight">
                        ACADEMIA
                        <span
                            className="block text-xs tracking-[2px] font-sans font-medium"
                            style={{ color: 'var(--gold)' }}
                        >
                            PAINEL DE GESTÃO
                        </span>
                    </h1>
                </div>

                {/* Card do formulário */}
                <form
                    action={formAction}
                    className="rounded-2xl p-7"
                    style={{ background: 'var(--card)', border: '1px solid var(--line)' }}
                >
                    <h2 className="font-display text-xl mb-1">Entrar</h2>
                    <p className="text-xs mb-6" style={{ color: 'var(--muted)' }}>
                        Acesse com seu e-mail e senha
                    </p>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
                                E-mail
                            </label>
                            <input
                                name="email"
                                type="email"
                                required
                                placeholder="seu@email.com"
                                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors"
                                style={{ background: 'var(--card2)', border: '1px solid var(--line)', color: 'var(--text)' }}
                                onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                                onBlur={(e) => (e.target.style.borderColor = 'var(--line)')}
                            />
                        </div>

                        <div>
                            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
                                Senha
                            </label>
                            <input
                                name="senha"
                                type="password"
                                required
                                placeholder="••••••••"
                                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors"
                                style={{ background: 'var(--card2)', border: '1px solid var(--line)', color: 'var(--text)' }}
                                onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
                                onBlur={(e) => (e.target.style.borderColor = 'var(--line)')}
                            />
                        </div>
                    </div>

                    {state.error && (
                        <p
                            className="text-xs mt-4 px-3 py-2 rounded-lg"
                            style={{ background: 'rgba(231,76,60,.12)', color: 'var(--danger)' }}
                        >
                            {state.error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 mt-6 text-sm font-bold transition-colors disabled:opacity-50"
                        style={{ background: 'var(--gold)', color: 'var(--bg)' }}
                    >
                        <LogIn size={16} />
                        {isPending ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>
            </div>
        </div>
    )
}
