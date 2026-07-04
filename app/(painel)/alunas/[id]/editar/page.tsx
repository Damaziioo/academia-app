import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import EditarAlunaForm from './editar-aluna-form'

export default async function EditarAlunaPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: aluna } = await supabase
        .from('alunas')
        .select('id, nome, email, telefone, data_nascimento')
        .eq('id', id)
        .single()

    if (!aluna) notFound()

    return (
        <div className="space-y-6 max-w-lg">
            <div>
                <h2 className="font-display text-2xl">Editar aluna</h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    {aluna.nome}
                </p>
            </div>

            <EditarAlunaForm aluna={aluna} />
        </div>
    )
}
