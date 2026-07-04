# Spec — Sistema de Gestão de Academias

> Última atualização: primeiro deploy em produção (Netlify) concluído.

## Stack
- **Front-end**: Next.js 16 (App Router, Turbopack), hospedado na **Netlify**
- **Back-end**: Next.js Server Actions (sem API separada)
- **Banco de dados**: Supabase (Postgres)
- **Autenticação**: Supabase Auth (login por e-mail/senha, convite por e-mail)
- **Repositório**: GitHub (`Damaziioo/academia-app`)

## Papéis de acesso (`profiles.role`)
| papel | escopo | como é criado |
|---|---|---|
| `admin` | Global — enxerga e gerencia **todas** as academias do sistema | Promovido manualmente via SQL (`update profiles set role='admin', academia_id=null`). Não pertence a nenhuma academia (`academia_id` nullable). |
| `staff` | Uma única academia — gerencia alunas, planos e matrículas dela | Convidado por um `admin` ao criar uma academia em `/academias` |
| `aluna` | Portal próprio, somente leitura — vê seu cadastro/plano/matrícula | Convidada por um `staff` a partir do cadastro dela em `/alunas` |

Um mesmo profile **não** transita entre academias — staff/aluna pertence a exatamente uma (`academia_id`), admin não pertence a nenhuma.

## Modelo de dados

### `academias`
| campo | tipo |
|---|---|
| id | uuid, PK |
| nome | text |
| criado_em | timestamptz |

### `profiles` (espelho 1:1 de `auth.users`)
| campo | tipo | obs |
|---|---|---|
| id | uuid, PK | = `auth.users.id` |
| academia_id | uuid, FK, **nullable** | null quando `role = admin` |
| role | enum: admin / staff / aluna | |
| nome | text | |
| email | text | |

Criado automaticamente pelo trigger `handle_new_user`, lendo `academia_id`, `role`, `nome` do `raw_user_meta_data` enviado no signup/convite.

### `alunas`
| campo | tipo | obs |
|---|---|---|
| id | uuid, PK | |
| academia_id | uuid, FK | |
| user_id | uuid, FK, nullable, unique | liga ao login dela; nulo até aceitar convite |
| nome | text | |
| email | text | único por academia |
| telefone | text | |
| data_nascimento | date | |
| status | enum: Ativa / Inativa | |
| criado_em / atualizado_em | timestamptz | |

### `planos`
| campo | tipo | obs |
|---|---|---|
| id | uuid, PK | |
| academia_id | uuid, FK | |
| nome_plano | text | ex: Mensal, Trimestral |
| preco | numeric(10,2) | |
| modalidade | text | ex: Musculação, Crossfit |
| periodicidade | enum: Mensal / Trimestral / Semestral / Anual | define quantos meses somar na matrícula |

### `matriculas`
| campo | tipo | obs |
|---|---|---|
| id | uuid, PK | |
| academia_id | uuid, FK | |
| aluna_id | uuid, FK | |
| plano_id | uuid, FK | `on delete restrict` — não deixa apagar plano com matrícula ativa |
| data_inicio | date | |
| data_fim | date | **calculada automaticamente** na Server Action a partir de `data_inicio` + periodicidade do plano (respeitando fim de mês) |

> Status da matrícula (Ativa/Expirada) não é coluna — é derivado comparando `data_fim` com a data atual no momento da renderização.

## Funções auxiliares (RLS)
```sql
get_my_academia_id() -- academia do usuário logado (null se admin)
get_my_role()        -- role do usuário logado
```
Ambas `SECURITY DEFINER`, evitando policies recursivas sobre `profiles`.

## RLS — regras de acesso
- **`admin`**: bypassa o isolamento por tenant em todas as tabelas (`or get_my_role() = 'admin'` em toda policy).
- **`staff`**: CRUD completo em `alunas`, `planos`, `matriculas` — só dentro da própria `academia_id`. Só enxerga a própria `academia` (não a lista completa).
- **`aluna`**: `SELECT` no próprio registro em `alunas`, nas próprias `matriculas`, e leitura dos `planos` da academia. Sem escrita em nada.
- Toda tabela tem RLS habilitado; grants de `SELECT/INSERT/UPDATE/DELETE` concedidos manualmente a `authenticated` e `service_role` (Data API não expõe tabelas novas automaticamente por decisão de configuração).

## Server Actions (`lib/actions/`)
| arquivo | responsabilidade |
|---|---|
| `onboarding.ts` | `admin` cria uma nova `academia` + convida o `staff` responsável (service role) |
| `alunas.ts` | CRUD de alunas (criar, ativar/inativar, excluir) |
| `planos.ts` | CRUD de planos (criar, excluir; bloqueado se houver matrícula vinculada) |
| `matriculas.ts` | Cria matrícula calculando `data_fim` automaticamente; exclui matrícula |
| `convite-aluna.ts` | Convida aluna pro portal (`inviteUserByEmail`, service role) + reenvio (`resetPasswordForEmail`, cliente comum) |
| `auth.ts` | Login (redireciona por role) e logout |

`lib/auth/guards.ts` — `requireRole([...])`, usado no topo das páginas server-side pra bloquear acesso por papel.

## Fluxo de autenticação
1. **Admin** loga → cai em `/academias`
2. Admin cria academia + convida staff por e-mail (link do Supabase Auth)
3. **Staff** recebe e-mail → `/auth/callback` troca o código por sessão → `/convite/definir-senha` → define senha → `/alunas`
4. Staff cadastra alunas em `/alunas`, planos em `/planos`, matrícula em `/matriculas`
5. Staff clica **Convidar** numa aluna → mesmo fluxo de convite → aluna define senha → `/portal`

## Estrutura de páginas (`app/`)
```
/login                      — login (redireciona por role)
/academias                  — admin: lista + cria academias
/alunas                     — staff/admin: CRUD alunas + convite
/planos                     — staff/admin: CRUD planos
/matriculas                 — staff/admin: CRUD matrículas
/portal                     — aluna: vê próprio cadastro/matrícula
/convite/definir-senha      — primeira senha após convite
/auth/callback              — troca code por sessão (route handler)
```

## Deploy
- **Repositório**: GitHub, branch `main`
- **Hospedagem**: Netlify (Next.js Runtime v5, detecção automática do `@netlify/plugin-nextjs`)
- **Build command**: `next build` · **Publish directory**: `.next`
- **Variáveis de ambiente**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`
- **`SECRETS_SCAN_OMIT_KEYS`** configurado para as 3 variáveis `NEXT_PUBLIC_*` (esperado que apareçam no bundle client-side; `SUPABASE_SECRET_KEY` nunca deve aparecer nesse scan)
- **Supabase → Authentication → Redirect URLs**: precisa incluir `https://academia-v0.netlify.app/auth/callback`

## Migrações aplicadas (`supabase/migrations/`)
1. `0001_initial_schema.sql` — schema inicial (academias, profiles, alunas, planos, matriculas) + RLS + trigger de profile
2. `0002_grants_data_api.sql` — GRANT manual de privilégios (Data API não expõe tabelas novas por padrão)
3. `0003_periodicidade_planos.sql` — adiciona enum `periodicidade_plano` e coluna em `planos`
4. `0004_admin_global.sql` — torna `academia_id` opcional em `profiles`; reescreve todas as policies para reconhecer `admin` como papel global

## Pendências / próximos passos
- [ ] Layout compartilhado (sidebar/nav, header consistente entre páginas de staff)
- [ ] Deixar `/portal` apresentável pra aluna (hoje é um placeholder simples)
- [ ] Botão de editar em planos (hoje só cria/exclui)
- [ ] SMTP customizado em produção (hoje usa o servidor compartilhado do Supabase, com rate limit baixo — avaliar Brevo/Resend antes de uso real com muitas alunas)
- [ ] Tela de edição de dados da aluna (hoje só cadastro inicial pelo staff)
