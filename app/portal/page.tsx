import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function PortalPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: aluna } = await supabase
    .from('alunas')
    .select('nome, status, matriculas(data_inicio, data_fim, planos(nome_plano, modalidade))')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="max-w-lg mx-auto mt-10 p-6">
      <h1 className="text-2xl font-bold">Olá, {aluna?.nome}!</h1>
      <p className="text-gray-500 mt-1">Status: {aluna?.status}</p>
      {/* Vamos deixar essa tela bonita na parte 3 (front-end) */}
    </div>
  )
}
