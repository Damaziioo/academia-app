'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { Save, ArrowLeft } from 'lucide-react'
import { atualizarPlanoAction, type EditarPlanoState } from '@/lib/actions/planos'

const initialState: EditarPlanoState = { error: null }

type Plano = {
    id: string
    nome_plano: string
    preco: number
    modalidade: string
    periodicidade: string
}

export default function EditarPlanoForm({ plano }: { plano: Plano }) {
    const atualizarComId = atualizarPlanoAction.bind(null, plano.id)
    const [state, formAction, isPending] = useActionState(atualizarComId, initialState)

    return (
        <form action={formAction} className="panel space-y-3.5">
            <div>
                <label className="field-label">Nome do plano</label>
                <input name="nome_plano" defaultValue={plano.nome_plano} required className="field-input" />
            </div>

            <div>
                <label className="field-label">Modalidade</label>
                <input name="modalidade" defaultValue={plano.modalidade} required className="field-input" />
            </div>

            <div>
                <label className="field-label">Preço</label>
                <input
                    name="preco"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={plano.preco}
                    required
                    className="field-input"
                />
            </div>

            <div>
                <label className="field-label">Periodicidade</label>
                <select name="periodicidade" defaultValue={plano.periodicidade} required className="field-input">
                    <option value="Mensal">Mensal</option>
                    <option value="Trimestral">Trimestral</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Anual">Anual</option>
                </select>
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
                <Link href="/planos" className="btn-outline">
                    <ArrowLeft size={16} /> Cancelar
                </Link>
            </div>
        </form>
    )
}
