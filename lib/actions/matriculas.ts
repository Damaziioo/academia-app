'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type MatriculaFormState = { error: string | null }

type Periodicidade = 'Mensal' | 'Trimestral' | 'Semestral' | 'Anual'

const MESES_POR_PERIODICIDADE: Record<Periodicidade, number> = {
  Mensal: 1,
  Trimestral: 3,
  Semestral: 6,
  Anual: 12,
}

function calcularDataFim(dataInicio: string, periodicidade: Periodicidade): string {
  const [ano, mes, dia] = dataInicio.split('-').map(Number)
  const meses = MESES_POR_PERIODICIDADE[periodicidade]

  const data = new Date(Date.UTC(ano, mes - 1 + meses, dia))

  if (data.getUTCDate() !== dia) {
    data.setUTCDate(0)
  }

  return data.toISOString().split('T')[0]
}

export async function criarMatriculaAction(
  _prevState: MatriculaFormState,
  formData: FormData
): Promise<MatriculaFormState> {
  const alunaId = formData.get('aluna_id') as string
  const planoId = formData.get('plano_id') as string
  const dataInicio = formData.get('data_inicio') as string

  if (!alunaId || !planoId || !dataInicio) {
    return { error: 'Preencha todos os campos.' }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, academia_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return { error: 'Perfil não encontrado.' }
  }

  let academiaId: string | null
  if (profile.role === 'staff') {
    academiaId = profile.academia_id
  } else if (profile.role === 'admin') {
    academiaId = formData.get('academia_id') as string
    if (!academiaId) return { error: 'Selecione uma academia.' }
  } else {
    return { error: 'Sem permissão para essa ação.' }
  }

  const { data: plano, error: planoError } = await supabase
    .from('planos')
    .select('periodicidade')
    .eq('id', planoId)
    .single()

  if (planoError || !plano) {
    return { error: 'Plano não encontrado.' }
  }

  const dataFim = calcularDataFim(dataInicio, plano.periodicidade as Periodicidade)

  const { error } = await supabase.from('matriculas').insert({
    academia_id: academiaId,
    aluna_id: alunaId,
    plano_id: planoId,
    data_inicio: dataInicio,
    data_fim: dataFim,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/matriculas')
  return { error: null }
}

export async function deletarMatriculaAction(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('matriculas').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/matriculas')
}
