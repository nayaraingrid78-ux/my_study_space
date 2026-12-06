# My Study Space

Aplicativo pessoal de estudos em Next.js, com persistência no Notion.

## Áreas incluídas

- Dashboard e navegação lateral responsiva.
- Kanban de estudos com criação, edição, movimentação e arquivamento.
- Backlog de matérias.
- Cadernos independentes.
- Editor Cornell com campos separados para pistas, anotações e resumo, seleção de caderno, data e tags.
- Salvamento automático das notas Cornell após 1,1 segundo sem digitação, diretamente no Notion; a interface indica quando o salvamento foi concluído.
- Biblioteca de conteúdos.
- Páginas personalizadas com título, categoria, conteúdo e relação opcional com uma página superior.
- Backend server-side para leitura e operações CRUD nas fontes de dados do Notion.

## Bancos no Notion

Os seis bancos estão dentro de `ML - Conceitos`:

- MSS — Kanban de estudos
- MSS — Backlog de matérias
- MSS — Cadernos
- MSS — Notas Cornell
- MSS — Biblioteca
- MSS — Páginas personalizadas

A base de Notas Cornell possui relação com Cadernos. A base de Páginas personalizadas possui relação consigo mesma para indicar uma página superior.

## Configuração local

1. Instale Node.js LTS.
2. Extraia o projeto.
3. Copie `.env.example` para `.env.local`.
4. Crie uma integração interna no Notion e copie o token para `NOTION_TOKEN`.
5. Compartilhe a página `ML - Conceitos` (ou os seis bancos) com essa integração em `••• → Connections → Add connections`.
6. Confira os IDs de data source no `.env.local`.
7. Execute `npm install` e `npm run dev`.
8. Abra `http://localhost:3000`.

## Segurança

- Token somente no servidor; nunca use prefixo `NEXT_PUBLIC_`.
- Não envie `.env.local` ao GitHub.
- Antes de publicar, configure `APP_ACCESS_PASSWORD`, HTTPS e domínio privado.

## Limitações que ainda precisam ser concluídas

- O editor Cornell salva os três campos como texto nas propriedades do Notion. Formatação rica, imagens, tabelas e blocos avançados ainda não estão implementados.
- O salvamento automático exige que o título esteja preenchido e que a conexão permaneça ativa até a confirmação visual.
- Páginas personalizadas permitem CRUD de título, categoria, conteúdo textual e relação com página superior; ainda não há editor avançado de blocos, modelos ou navegação hierárquica dedicada.
- O carregamento de relações apresenta IDs do Notion; uma camada de navegação mais rica entre página pai e filhas ainda precisa ser finalizada.
- A integração depende do token e das permissões configuradas pelo proprietário do workspace.
- Testes automatizados, build validado e publicação/embedding ainda estão pendentes.

## API Notion

O backend usa `Notion-Version: 2025-09-03`, consulta fontes de dados e cria/atualiza/arquiva páginas. Erros da API são mostrados na interface; o aplicativo não apresenta registros fictícios.

## Etapa 5 — Dashboard conectado

O Dashboard agora consulta em paralelo as fontes reais de Kanban, Backlog, Cadernos e Biblioteca. Os indicadores são calculados a partir dos registros retornados pelo Notion (cards totais, em andamento, concluídos, percentual concluído e quantidade de matérias/cadernos/materiais). A área de atividade recente usa a data de última edição fornecida pelo Notion. Se a integração não estiver configurada ou algum banco não estiver acessível, o painel mostra o erro em vez de exibir números de demonstração.

## Validação desta etapa

- O componente de Dashboard e a navegação foram atualizados.
- `tsc --noEmit` não pôde concluir a validação porque as dependências do projeto (`next`, `react`, `lucide-react` e tipos Node) não estão instaladas neste ambiente.
- `npm install --no-audit --no-fund` excedeu o limite de execução; por isso, não declarar build ou testes de execução como aprovados.

## Etapa 6 — Editor de páginas

A área de páginas personalizadas ganhou modelos iniciais (conceito, sessão de estudo e projeto), atalhos para inserir títulos, subtítulos, negrito, itálico, listas, citações e código em sintaxe Markdown, além de campo de conteúdo ampliado. O conteúdo continua sendo gravado no campo `Conteúdo` do banco do Notion. **Importante:** nesta etapa, a formatação é armazenada como texto Markdown no campo da base; ainda não é convertida em blocos nativos formatados do corpo da página Notion.

A hierarquia de páginas usa a relação `Página superior` criada na base. A interface ainda precisa de uma visualização em árvore completa e de navegação dedicada para subpáginas.

## Validação

O projeto ainda requer `npm install`, configuração de `.env.local` e execução de `npm run build` no computador de desenvolvimento. Não declare a aplicação pronta para produção antes de passar por esses testes e validar CRUD real em cada uma das seis bases.

## Etapa 7 — Conteúdo nativo de páginas e paginação

- A consulta das fontes de dados agora percorre páginas de resultados do Notion (até 500 registros por requisição lógica), em vez de considerar apenas os primeiros 100.
- Páginas personalizadas passam a converter Markdown simples em blocos nativos do corpo da página no Notion: títulos, subtítulos, parágrafos, listas com marcadores, listas numeradas, citações e blocos de código.
- Ao atualizar o conteúdo de uma página personalizada, o backend substitui os blocos de conteúdo gerenciados pelo aplicativo e preserva as propriedades da página.
- O conteúdo continua disponível também na propriedade `Conteúdo` para pesquisa e pré-visualização no aplicativo.

**Atenção:** a substituição do corpo remove os blocos filhos existentes da página antes de recriá-los a partir do campo de conteúdo enviado. Use a área de conteúdo do My Study Space como fonte de edição dessas páginas. Não coloque manualmente blocos independentes dentro dessas páginas se quiser preservar o conteúdo ao salvar pelo aplicativo. A API e as permissões da integração ainda precisam ser validadas com o token do workspace.

## Etapa 8 — Preservação de blocos manuais

A sincronização do corpo das páginas personalizadas agora delimita o conteúdo gerenciado pelo aplicativo com marcadores próprios. Ao salvar novamente, o backend remove apenas o trecho delimitado e recria esse conteúdo, preservando blocos adicionados manualmente fora da região gerenciada. Em páginas já existentes sem os marcadores, o primeiro salvamento acrescenta a região gerenciada ao final e não apaga o conteúdo anterior.

Os marcadores ficam visíveis no corpo da página do Notion e indicam a área que o My Study Space controla. A integração ainda depende do token e deve ser validada no workspace real antes de uso produtivo.

## Etapa 9 — Organização hierárquica de páginas

- A área de páginas personalizadas agora identifica a página superior vinculada e mostra quantas subpáginas estão relacionadas a cada página.
- O seletor de página superior oferece explicitamente a opção de criar uma página na raiz (sem superior).
- A hierarquia é derivada da relação nativa `Página superior` da base do Notion; não é mantida em uma estrutura paralela local.
- A interface ainda apresenta as páginas em cartões, com indicação de vínculo e contagem de descendentes diretos; uma árvore expansível com navegação em profundidade fica para a revisão final de UX.

## Etapa 10 — Navegação em árvore

A navegação hierárquica de páginas personalizadas utiliza a relação de página superior. A estrutura é obtida dos dados do Notion; não existe cópia paralela em armazenamento local.

## Etapa 11 — Verificação estática

O script `npm run preflight` verifica arquivos essenciais, documentação das variáveis de ambiente e alguns requisitos de segurança por inspeção estática. Ele não substitui compilação, lint, testes de integração ou validação com token real.

## Etapa 12 — Preparação para publicação

O arquivo `DEPLOY.md` contém o procedimento completo para configurar a integração interna do Notion, publicar o repositório privado na Vercel, cadastrar variáveis de ambiente, testar a sincronização real e incorporar a URL HTTPS no Notion.

**Status honesto:** esta etapa entrega a preparação e o guia de publicação. O deploy ainda não foi realizado, pois depende de acesso às contas do GitHub/Vercel e do segredo da integração do Notion, que deve ser inserido diretamente nas configurações locais/da Vercel pelo proprietário. O build e os testes com token real continuam pendentes até que as dependências sejam instaladas e as credenciais sejam configuradas.
