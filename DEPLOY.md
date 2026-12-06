# Publicação do My Study Space (Vercel + Notion)

Este guia prepara a publicação, mas **não publica o projeto sozinho**. A publicação exige acesso à conta GitHub/Vercel do proprietário e um token de integração do Notion. Nunca envie o token nesta conversa nem o coloque em arquivos versionados.

## 1. Preparar a integração do Notion

1. No Notion, abra **Settings → Connections → Develop or manage integrations** e crie uma integração interna.
2. Copie o segredo da integração. Ele será usado somente como `NOTION_TOKEN` no ambiente do servidor.
3. Volte à página `ML - Conceitos` e compartilhe a página (ou cada uma das seis bases) com a integração em **••• → Connections → Add connections**.
4. Confirme que a integração tem acesso de leitura e edição às seis bases do My Study Space.
5. Confira os IDs das seis fontes de dados no `.env.example` contra as fontes exibidas no Notion. Se algum banco tiver sido recriado, atualize o ID correspondente no ambiente de implantação.

## 2. Publicar o código no GitHub

1. Extraia o ZIP em uma pasta local.
2. Instale Node.js 20.9 ou superior.
3. Abra um terminal nessa pasta e execute:

```bash
npm install
npm run preflight
npm run lint
npm run build
```

4. Só prossiga se os comandos terminarem sem erros. Se houver erro, corrija antes de publicar.
5. Crie um repositório **privado** no GitHub e envie o conteúdo do projeto. O `.gitignore` já exclui `.env`, `.env.local`, `node_modules`, `.next` e `.vercel`.
6. Antes do `git push`, confira com `git status` que nenhum arquivo `.env*` com segredos está sendo enviado. O `.env.example` é seguro porque contém apenas nomes e IDs de configuração, sem token.

## 3. Criar o projeto na Vercel

1. Entre na Vercel e selecione **Add New → Project**.
2. Importe o repositório privado do GitHub.
3. Mantenha o framework Next.js detectado automaticamente.
4. Em **Settings → Environment Variables**, cadastre as variáveis abaixo para Production (e Preview, se realmente for usar):
   - `NOTION_TOKEN` — segredo da integração interna do Notion.
   - `NOTION_PARENT_PAGE_ID` — ID da página `ML - Conceitos`.
   - `NOTION_KANBAN_DATA_SOURCE_ID`
   - `NOTION_SUBJECTS_DATA_SOURCE_ID`
   - `NOTION_NOTEBOOKS_DATA_SOURCE_ID`
   - `NOTION_NOTES_DATA_SOURCE_ID`
   - `NOTION_LIBRARY_DATA_SOURCE_ID`
   - `NOTION_PAGES_DATA_SOURCE_ID`
   - `APP_ACCESS_PASSWORD` — crie uma senha longa, exclusiva e difícil de adivinhar.
5. Não crie variáveis `NEXT_PUBLIC_*` para token ou senha.
6. Clique em **Deploy**. Aguarde o build e confira os logs. Se alterar variáveis depois, faça novo deploy para aplicá-las.

## 4. Verificações após o deploy

1. Abra a URL HTTPS gerada pela Vercel. A tela de login deve aparecer.
2. Entre com `APP_ACCESS_PASSWORD`.
3. Abra `/api/health`. O status `ready_for_connection_check` indica que as variáveis obrigatórias estão presentes; **não comprova sozinho** que o token tem acesso às bases.
4. No aplicativo, abra Dashboard, Kanban, Backlog, Cadernos, Notas Cornell, Biblioteca e Páginas. Confirme leitura e faça um teste controlado de criar, editar e arquivar um registro em cada área. Remova os registros de teste depois.
5. Confira no Notion se as alterações chegaram às bases corretas. Se houver `401`/`403`, revise o token e o compartilhamento das bases com a integração.
6. Só considere a aplicação pronta para uso depois de confirmar o fluxo real de leitura e gravação.

## 5. Incorporar no Notion

Depois de validar a aplicação publicada, copie a URL HTTPS da Vercel. Na página do Notion, insira `/embed` e cole a URL. Se a incorporação não aceitar a autenticação ou limitar a visualização, use a URL diretamente no navegador. Mantenha a proteção por senha ativa; não torne a aplicação pública apenas para contornar limitações de embed.

## Segurança e limites

- `NOTION_TOKEN` e `APP_ACCESS_PASSWORD` são segredos de servidor e não podem ser prefixados com `NEXT_PUBLIC_`.
- Não compartilhe `.env.local`, capturas que revelem segredos ou logs com tokens.
- A proteção atual é uma senha compartilhada com cookie de sessão HttpOnly de sete dias; não é um sistema de contas individuais, recuperação de senha ou controle granular de usuários.
- O endpoint `/api/health` verifica presença de variáveis, não executa uma chamada autenticada de diagnóstico ao Notion.
- O app depende das permissões da integração no workspace. Revogar o acesso da integração interrompe a sincronização.
- A publicação e o teste com dados reais não foram executados por este pacote. São ações que precisam ocorrer nas contas do proprietário.
