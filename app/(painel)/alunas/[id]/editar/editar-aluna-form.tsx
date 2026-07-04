'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Save, ArrowLeft } from 'lucide-react'
import { atualizarAlunaAction, type EditarAlunaState } from '@/lib/actions/alunas'

const initialState: EditarAlunaState = { error: null }

type Aluna = {
    id: string
    nome: string
    email: string
    telefone: string | null
    data_nascimento: string | null
}

export default function EditarAlunaForm({ aluna }: { aluna: Aluna }) {
    const atualizarComId = atualizarAlunaAction.bind(null, aluna.id)
    const [state, formAction, isPending] = useActionState(atualizarComId, initialState)

    return (
        <form action={formAction} className="panel space-y-3.5">
            <div>
                <label className="field-label">Nome</label>
                <input name="nome" defaultValue={aluna.nome} required className="field-input" />
            </div>

            <div>
                <label className="field-label">E-mail</label>
                <input name="email" type="email" defaultValue={aluna.email} required className="field-input" />
            </div>

            <div>
                <label className="field-label">Telefone</label>
                <input name="telefone" defaultValue={aluna.telefone ?? ''} className="field-input" />
            </div>

            <div>
                <label className="field-label">Data de nascimento</label>
                <input
                    name="data_nascimento"
                    type="date"
                    defaultValue={aluna.data_nascimento ?? ''}
                    className="field-input"
                />
            </div>

            {state.error && (
                <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(231,76,60,.12)', color: 'var(--danger)' }}>
                    {state.error}
                </p>
            )}

            <div className="flex gap-2">
                <button type="submit" disabled={isPending} className="btn">
                    <Save size={16} /> {isPending ? 'Salvando...' : 'Salvar alterações'}
                </button>
                <Link href="/alunas" className="btn-outline">
                    <ArrowLeft size={16} /> Cancelar
                </Link>
            </div>
        </form>
    )
}
