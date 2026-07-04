import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CalendarDays, Dumbbell, History } from 'lucide-react'
import LogoutButton from '@/components/logout-button'

export default async function PortalPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: aluna } = await supabase
    .from('alunas')
    .select(`
      nome, status,
      matriculas(data_inicio, data_fim, planos(nome_plano, modalidade, periodicidade))
    `)
    .eq('user_id', user.id)
    .single()

  if (!aluna) redirect('/login')

  const hoje = new Date().toISOString().split('T')[0]

  const todasMatriculas = aluna.matriculas ?? []
  const matriculasAtivas = todasMatriculas
    .filter((m) => m.data_fim >= hoje)
    .sort((a, b) => (a.data_fim < b.data_fim ? 1 : -1))
  const matriculasEncerradas = todasMatriculas
    .filter((m) => m.data_fim < hoje)
    .sort((a, b) => (a.data_fim < b.data_fim ? 1 : -1))

  const iniciais = aluna.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

  function diasRestantesDe(dataFim: string) {
    return Math.ceil(
      (new Date(dataFim + 'T00:00:00').getTime() - new Date(hoje + 'T00:00:00').getTime()) /
      (1000 * 60 * 60 * 24)
    )
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-lg mx-auto p-5 md:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center font-bold"
              style={{ background: 'var(--navy)', color: 'var(--gold-light)' }}
            >
              {iniciais}
            </div>
            <div>
              <h1 className="font-display text-lg leading-tight">Olá, {aluna.nome.split(' ')[0]}!</h1>
              <span className={`badge ${aluna.status === 'Ativa' ? 'badge-ok' : 'badge-bad'}`}>
                {aluna.status}
              </span>
            </div>
          </div>
          <LogoutButton />
        </div>

        {/* Matrículas ativas (pode ter mais de uma) */}
        {matriculasAtivas.length > 0 ? (
          <div className="space-y-4">
            {matriculasAtivas.map((m, i) => {
              const dias = diasRestantesDe(m.data_fim)
              return (
                <div key={i} className="plan-card">
                  <span className="pill">
                    <Dumbbell size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
                    {m.planos?.modalidade}
                  </span>

                  <h2 className="font-display text-xl mt-3">{m.planos?.nome_plano}</h2>
                  <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
                    Periodicidade: {m.planos?.periodicidade}
                  </p>

                  <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--muted)' }}>
                    <CalendarDays size={15} />
                    {new Date(m.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
                    {' → '}
                    {new Date(m.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </div>

                  <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--line)' }}>
                    {dias <= 7 ? (
                      <span className="badge badge-gold">Vence em {dias} dia{dias === 1 ? '' : 's'}</span>
                    ) : (
                      <span className="badge badge-ok">Em dia · {dias} dias restantes</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="panel">
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Você não tem nenhuma matrícula ativa no momento. Fale com a recepção da sua academia.
            </p>
          </div>
        )}

        {/* Histórico de matrículas encerradas */}
        {matriculasEncerradas.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm flex items-center gap-2" style={{ color: 'var(--muted)' }}>
              <History size={15} />
              Histórico de matrículas
            </h3>

            <div className="panel !p-0 divide-y" style={{ borderColor: 'var(--line)' }}>
              {matriculasEncerradas.map((m, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-sm font-medium">{m.planos?.nome_plano}</div>
                    <div className="text-xs" style={{ color: 'var(--muted)' }}>
                      {new Date(m.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
                      {' → '}
                      {new Date(m.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <span className="badge badge-bad">Encerrada</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
