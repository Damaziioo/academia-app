import { createClient } from '@/lib/supabase/server'
import { requireRole } from '@/lib/auth/guards'
import { Building2 } from 'lucide-react'
import NovaAcademiaForm from './nova-academia-form'

export default async function AcademiasPage() {
    await requireRole(['admin'])
    const supabase = await createClient()

    const { data: academias, error } = await supabase
        .from('academias')
        .select('id, nome, criado_em')
        .order('nome')

    return (
        <div className="space-y-6">
            <div>
                <h2 className="font-display text-2xl">Academias</h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    Cadastre academias e convide o responsável (staff) de cada uma
                </p>
            </div>

            <NovaAcademiaForm />

            {error && (
                <p className="text-sm" style={{ color: 'var(--danger)' }}>
                    Erro ao carregar academias: {error.message}
                </p>
            )}

            {academias?.length === 0 && (
                <div className="panel">
                    <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
                        Nenhuma academia cadastrada ainda.
                    </p>
                </div>
            )}

            {/* Desktop: tabela */}
            {academias && academias.length > 0 && (
                <div className="panel hidden md:block">
                    <table className="table-base">
                        <thead>
                            <tr>
                                <th>Academia</th>
                                <th>Criada em</th>
                            </tr>
                        </thead>
                        <tbody>
                            {academias.map((a) => (
                                <tr key={a.id}>
                                    <td>
                                        <div className="flex items-center gap-2.5">
                                            <div
                                                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                                                style={{ background: 'var(--card2)', color: 'var(--gold)' }}
                                            >
                                                <Building2 size={17} />
                                            </div>
                                            <span className="font-medium">{a.nome}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--muted)' }}>
                                        {new Date(a.criado_em).toLocaleDateString('pt-BR')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mobile: cards */}
            {academias && academias.length > 0 && (
                <div className="md:hidden space-y-3">
                    {academias.map((a) => (
                        <div key={a.id} className="panel !p-4 flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                                style={{ background: 'var(--card2)', color: 'var(--gold)' }}
                            >
                                <Building2 size={18} />
                            </div>
                            <div className="min-w-0">
                                <div className="font-medium truncate">{a.nome}</div>
                                <div className="text-xs" style={{ color: 'var(--muted)' }}>
                                    Criada em {new Date(a.criado_em).toLocaleDateString('pt-BR')}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
