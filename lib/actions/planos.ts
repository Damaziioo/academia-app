'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export type PlanoFormState = { error: string | null }
export type EditarPlanoState = { error: string | null }

const PERIODICIDADES = ['Mensal', 'Trimestral', 'Semestral', 'Anual'] as const
type Periodicidade = typeof PERIODICIDADES[number]

function isPeriodicidadeValida(valor: string): valor is Periodicidade {
  return (PERIODICIDADES as readonly string[]).includes(valor)
}

export async function criarPlanoAction(
  _prevState: PlanoFormState,
  formData: FormData
): Promise<PlanoFormState> {
  const nomePlano = formData.get('nome_plano') as string
  const precoRaw = formData.get('preco') as string
  const modalidade = formData.get('modalidade') as string
  const periodicidade = formData.get('periodicidade') as string

  if (!nomePlano || !precoRaw || !modalidade || !periodicidade) {
    return { error: 'Preencha todos os campos.' }
  }

  if (!isPeriodicidadeValida(periodicidade)) {
    return { error: 'Periodicidade inválida.' }
  }

  const preco = Number(precoRaw)
  if (Number.isNaN(preco) || preco < 0) {
    return { error: 'Preço inválido.' }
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

  const { error } = await supabase.from('planos').insert({
    academia_id: academiaId,
    nome_plano: nomePlano,
    preco,
    modalidade,
    periodicidade,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/planos')
  return { error: null }
}

export async function deletarPlanoAction(id: string) {
  const supabase = await createClient()
  const { error } = await supabase.from('planos').delete().eq('id', id)

  if (error) {
    if (error.code === '23503') {
      throw new Error('Não é possível excluir: existem matrículas usando esse plano.')
    }
    throw new Error(error.message)
  }

  revalidatePath('/planos')
}

export async function atualizarPlanoAction(
  id: string,
  _prevState: EditarPlanoState,
  formData: FormData
): Promise<EditarPlanoState> {
  const nomePlano = formData.get('nome_plano') as string
  const precoRaw = formData.get('preco') as string
  const modalidade = formData.get('modalidade') as string
  const periodicidade = formData.get('periodicidade') as string

  if (!nomePlano || !precoRaw || !modalidade || !periodicidade) {
    return { error: 'Preencha todos os campos.' }
  }

  if (!isPeriodicidadeValida(periodicidade)) {
    return { error: 'Periodicidade inválida.' }
  }

  const preco = Number(precoRaw)
  if (Number.isNaN(preco) || preco < 0) {
    return { error: 'Preço inválido.' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('planos')
    .update({ nome_plano: nomePlano, preco, modalidade, periodicidade })
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/planos')
  redirect('/planos')
}
