import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import EditarPlanoForm from './editar-plano-form'

export default async function EditarPlanoPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: plano } = await supabase
        .from('planos')
        .select('id, nome_plano, preco, modalidade, periodicidade')
        .eq('id', id)
        .single()

    if (!plano) notFound()

    return (
        <div className="space-y-6 max-w-lg">
            <div>
                <h2 className="font-display text-2xl">Editar plano</h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {plano.nome_plano}
                </p>
            </div>

            <EditarPlanoForm plano={plano} />
        </div>
    )
}
