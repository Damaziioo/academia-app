import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CalendarDays, Dumbbell } from 'lucide-react'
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

  // Pega a matrícula mais recente (maior data_inicio)
  const matriculaAtual = aluna.matriculas
    ?.slice()
    .sort((a, b) => (a.data_inicio < b.data_inicio ? 1 : -1))[0]

  const hoje = new Date().toISOString().split('T')[0]
  const expirada = matriculaAtual ? matriculaAtual.data_fim < hoje : false

  const diasRestantes = matriculaAtual
    ? Math.ceil(
      (new Date(matriculaAtual.data_fim + 'T00:00:00').getTime() - new Date(hoje + 'T00:00:00').getTime()) /
      (1000 * 60 * 60 * 24)
    )
    : null

  const iniciais = aluna.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()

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

        {/* Card do plano atual */}
        {matriculaAtual ? (
          <div className="plan-card">
            <span className="pill">
              <Dumbbell size={11} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
              {matriculaAtual.planos?.modalidade}
            </span>

            <h2 className="font-display text-xl mt-3">{matriculaAtual.planos?.nome_plano}</h2>
            <p className="text-xs mb-4" style={{ color: 'var(--muted)' }}>
              Periodicidade: {matriculaAtual.planos?.periodicidade}
            </p>

            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--muted)' }}>
              <CalendarDays size={15} />
              {new Date(matriculaAtual.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
              {' → '}
              {new Date(matriculaAtual.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
            </div>

            <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--line)' }}>
              {expirada ? (
                <span className="badge badge-bad">Plano expirado</span>
              ) : diasRestantes !== null && diasRestantes <= 7 ? (
                <span className="badge badge-gold">Vence em {diasRestantes} dia{diasRestantes === 1 ? '' : 's'}</span>
              ) : (
                <span className="badge badge-ok">
                  Em dia · {diasRestantes} dias restantes
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="panel">
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
              Você ainda não tem nenhuma matrícula ativa. Fale com a recepção da sua academia.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
