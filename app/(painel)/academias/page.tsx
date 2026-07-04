import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth/guards'
import LogoutButton from '@/components/logout-button'
import NovaAcademiaForm from './nova-academia-form'

export default async function AcademiasPage() {
    await requireRole(['admin'])
    const supabase = await createClient()

    const { data: academias, error } = await supabase
        .from('academias')
        .select('id, nome, criado_em')
        .order('nome')

    return (
        <div className="max-w-3xl mx-auto mt-10 p-6 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Academias</h1>
                <LogoutButton />
            </div>

            <NovaAcademiaForm />

            {error && <p className="text-red-600 text-sm">Erro ao carregar academias: {error.message}</p>}

            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b">
                        <th className="py-2">Nome</th>
                        <th>Criada em</th>
                    </tr>
                </thead>
                <tbody>
                    {academias?.map((a) => (
                        <tr key={a.id} className="border-b">
                            <td className="py-2">{a.nome}</td>
                            <td>{new Date(a.criado_em).toLocaleDateString('pt-BR')}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {academias?.length === 0 && <p className="text-gray-500">Nenhuma academia cadastrada ainda.</p>}
        </div>
    )
}
