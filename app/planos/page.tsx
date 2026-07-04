import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { deletarPlanoAction } from '@/lib/actions/planos'
import { requireRole } from '@/lib/auth/guards'
import NovoPlanoForm from './novo-plano-form'

export default async function PlanosPage() {
  await requireRole(['admin', 'staff'])
  const supabase = await createClient()

  const { data: planos, error } = await supabase
    .from('planos')
    .select('id, nome_plano, preco, modalidade, periodicidade')
    .order('nome_plano')

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 space-y-8">
      <h1 className="text-2xl font-bold">Planos</h1>

      <NovoPlanoForm />

      {error && <p className="text-red-600 text-sm">Erro ao carregar planos: {error.message}</p>}

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b">
            <th className="py-2">Nome</th>
            <th>Modalidade</th>
            <th>Preço</th>
            <th>Periodicidade</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {planos?.map((plano) => (
            <tr key={plano.id} className="border-b">
              <td className="py-2">{plano.nome_plano}</td>
              <td>{plano.modalidade}</td>
              <td>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(plano.preco)}
              </td>
              <td>{plano.periodicidade}</td>
              <td>
                <form action={deletarPlanoAction.bind(null, plano.id)}>
                  <button type="submit" className="text-sm text-red-600 underline">
                    Excluir
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {planos?.length === 0 && <p className="text-gray-500">Nenhum plano cadastrado ainda.</p>}
    </div>
  )
}
