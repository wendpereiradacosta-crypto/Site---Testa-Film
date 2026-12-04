# testa. · Propostas

Plataforma para criar propostas de orçamento (área privada com senha) e publicar um link para cada cliente.

- `/admin` → lista de propostas e editor (só você, com senha)
- `/p/CODIGO` → página que o cliente abre (só leitura; ele interage apenas com a oferta extra e a aprovação)

## Publicar passo a passo (cerca de 30 minutos)

1. **GitHub**: crie uma conta em github.com. Crie um repositório privado chamado `testa-propostas` e envie todos os arquivos desta pasta (botão *Add file → Upload files*, arrastando as pastas `api` e `public` e os arquivos `package.json`, `vercel.json`).
2. **Vercel**: crie uma conta em vercel.com entrando com o GitHub.
   - Atenção: o plano gratuito (Hobby) é para uso pessoal e sem fins comerciais. Para uso com clientes, o correto é o plano Pro, ou publicar na mesma conta paga do site principal.
3. Na Vercel: **Add New → Project**, escolha o repositório `testa-propostas` e clique em **Deploy** (deixe as configurações como estão).
4. Depois do deploy, abra o projeto → **Storage** e crie:
   - **Blob** (guarda fotos e vídeos) e conecte ao projeto;
   - **Upstash for Redis** (guarda as propostas; aparece em *Marketplace*) e conecte ao projeto.
   Isso cria sozinho as variáveis de acesso.
5. **Settings → Environment Variables**, adicione:
   - `ADMIN_PASSWORD`: a senha de entrada no `/admin` (use uma senha forte);
   - `NTFY_TOPIC` (opcional): um nome longo e secreto, por exemplo `testa-propostas-8f3k29x`, para receber avisos no celular.
   Depois clique em **Redeploy** (aba *Deployments*).
6. Abra `https://NOME-DO-PROJETO.vercel.app/admin` e entre com a senha.
7. **Avisos no celular**: instale o app *ntfy* (iPhone ou Android) e assine o mesmo nome de tópico. Você recebe um aviso quando o cliente abrir, adicionar um extra ou aprovar.
8. **Domínio próprio (depois)**: *Settings → Domains*, adicione `propostas.seudominio.com.br` e siga as instruções de DNS.

## Lista de conferência da primeira publicação

- [ ] Entrar no `/admin` com a senha (e conferir que senha errada não entra)
- [ ] Criar uma proposta, preencher e recarregar a página (os dados devem continuar)
- [ ] Anexar uma foto e um vídeo curto (até 30 s) e conferir se aparecem na vitrine
- [ ] Anexar uma logo de marca e um depoimento com foto
- [ ] Publicar e abrir o link `/p/...` em uma aba anônima
- [ ] No link do cliente: adicionar um extra (a tela rola até o investimento e o total gira) e aprovar com um nome
- [ ] Conferir no `/admin`: aberturas, aprovação e o aviso no celular
- [ ] Baixar o PDF e testar em computador e celular
- [ ] Duplicar uma proposta e salvar outra como modelo

## Notas técnicas (para o desenvolvedor)

- Estático em `public/` + funções serverless em `api/` (Node, ESM). Sem build.
- Dados: Upstash Redis (`prop:{id}` com JSON, conjunto `props`). Arquivos: Vercel Blob (upload direto do navegador, rota `api/upload.js`, até 150 MB por arquivo).
- `api/proposals.js`: lista, leitura, salvar, publicar, duplicar, modelo, excluir. O acesso de administrador usa o cabeçalho `x-admin` com a senha.
- `api/track.js`: abertura, extra adicionado/removido, aprovação e aviso via ntfy.
- O navegador carrega `@vercel/blob/client` por `import()` do esm.sh (em `blobUp`, no `public/app.js`); se preferir, trocar por um bundle próprio.
- Segurança: senha única; links com código aleatório; `noindex` em todas as páginas.
- Pendências conhecidas: validar a data de validade no servidor, limite de tentativas no login, rotina de limpeza de arquivos sem uso, backup do Redis, e testar o envio de vídeos grandes com conexão ruim.
