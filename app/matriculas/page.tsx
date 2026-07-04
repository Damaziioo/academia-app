import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { deletarMatriculaAction } from '@/lib/actions/matriculas'
import { requireRole } from '@/lib/auth/guards'
import NovaMatriculaForm from './nova-matricula-form'

export default async function MatriculasPage() {
  await requireRole(['admin', 'staff'])
  const supabase = await createClient()

  const [{ data: matriculas, error }, { data: alunas }, { data: planos }] = await Promise.all([
    supabase
      .from('matriculas')
      .select('id, data_inicio, data_fim, alunas(nome), planos(nome_plano)')
      .order('data_inicio', { ascending: false }),
    supabase.from('alunas').select('id, nome').eq('status', 'Ativa').order('nome'),
    supabase.from('planos').select('id, nome_plano, periodicidade').order('nome_plano'),
  ])

  const hoje = new Date().toISOString().split('T')[0]

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 space-y-8">
      <h1 className="text-2xl font-bold">Matrículas</h1>

      <NovaMatriculaForm alunas={alunas ?? []} planos={planos ?? []} />

      {error && <p className="text-red-600 text-sm">Erro ao carregar matrículas: {error.message}</p>}

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b">
            <th className="py-2">Aluna</th>
            <th>Plano</th>
            <th>Início</th>
            <th>Fim</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {matriculas?.map((m) => {
            const expirada = m.data_fim < hoje
            return (
              <tr key={m.id} className="border-b">
                <td className="py-2">{m.alunas?.nome}</td>
                <td>{m.planos?.nome_plano}</td>
                <td>{m.data_inicio}</td>
                <td>{m.data_fim}</td>
                <td>
                  <span className={expirada ? 'text-red-600' : 'text-green-600'}>
                    {expirada ? 'Expirada' : 'Ativa'}
                  </span>
                </td>
                <td>
                  <form action={deletarMatriculaAction.bind(null, m.id)}>
                    <button type="submit" className="text-sm text-red-600 underline">
                      Excluir
                    </button>
                  </form>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {matriculas?.length === 0 && <p className="text-gray-500">Nenhuma matrícula cadastrada ainda.</p>}
    </div>
  )
}
