import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, TrendingUp, AlarmClockCheck } from 'lucide-react'
import AcademiaSelector from '@/components/academia-selector'

const MESES_POR_PERIODICIDADE: Record<string, number> = {
    Mensal: 1,
    Trimestral: 3,
    Semestral: 6,
    Anual: 12,
}

export default async function DashboardPage({
    searchParams,
}: {
    searchParams: Promise<{ academia?: string }>
}) {
    const { academia: academiaParam } = await searchParams
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('role, academia_id')
        .eq('id', user.id)
        .single()

    if (!profile || profile.role === 'aluna') redirect('/portal')

    let academiaId: string | null = null
    let academias: { id: string; nome: string }[] = []

    if (profile.role === 'staff') {
        academiaId = profile.academia_id
    } else {
        const { data } = await supabase.from('academias').select('id, nome').order('nome')
        academias = data ?? []
        academiaId = academiaParam ?? null
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="font-display text-2xl">Dashboard</h2>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                    Visão geral da academia
                </p>
            </div>

            {profile.role === 'admin' && <AcademiaSelector academias={academias} />}

            {profile.role === 'admin' && !academiaId && (
                <div className="panel">
                    <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
                        Selecione uma academia acima para ver os indicadores dela.
                    </p>
                </div>
            )}

            {academiaId && <DashboardConteudo academiaId={academiaId} />}
        </div>
    )

    async function DashboardConteudo({ academiaId }: { academiaId: string }) {
        const hoje = new Date().toISOString().split('T')[0]
        const em7dias = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]

        const [{ count: alunasAtivas }, { data: matriculasAtivas }, { count: vencendoEm7Dias }] =
            await Promise.all([
                supabase
                    .from('alunas')
                    .select('id', { count: 'exact', head: true })
                    .eq('academia_id', academiaId)
                    .eq('status', 'Ativa'),

                supabase
                    .from('matriculas')
                    .select('data_fim, planos(preco, periodicidade)')
                    .eq('academia_id', academiaId)
                    .gte('data_fim', hoje),

                supabase
                    .from('matriculas')
                    .select('id', { count: 'exact', head: true })
                    .eq('academia_id', academiaId)
                    .gte('data_fim', hoje)
                    .lte('data_fim', em7dias),
            ])

        const receitaMensalEstimada = (matriculasAtivas ?? []).reduce((total, m) => {
            const preco = m.planos?.preco ?? 0
            const periodicidade = m.planos?.periodicidade ?? 'Mensal'
            const meses = MESES_POR_PERIODICIDADE[periodicidade] ?? 1
            return total + preco / meses
        }, 0)

        const kpis = [
            {
                label: 'Alunas ativas',
                valor: alunasAtivas ?? 0,
                icon: Users,
                cor: 'var(--gold)',
            },
            {
                label: 'Receita mensal estimada',
                valor: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                    receitaMensalEstimada
                ),
                icon: TrendingUp,
                cor: 'var(--success)',
            },
            {
                label: 'Matrículas vencendo em 7 dias',
                valor: vencendoEm7Dias ?? 0,
                icon: AlarmClockCheck,
                cor: 'var(--danger)',
            },
        ]

        return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon
                    return (
                        <div key={kpi.label} className="panel">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                                    {kpi.label}
                                </span>
                                <div
                                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                                    style={{ background: 'var(--card2)', color: kpi.cor }}
                                >
                                    <Icon size={17} />
                                </div>
                            </div>
                            <div className="font-display text-3xl">{kpi.valor}</div>
                        </div>
                    )
                })}
            </div>
        )
    }
}
