# ChatDeaf.ia

Protótipo navegável do assistente acessível para a comunidade surda brasileira. Inclui apoio à escrita em português, explicações, estudos com fontes de exemplo, anexos, conta local, histórico, planos e painel demonstrativo.

## Executar

```sh
npm ci
npm run dev
```

Abra o endereço que o Vite informar para ver a landing de lançamento ou acesse `/chat/` para abrir o chat. O contador usa 11 de janeiro de 2027 às 00h no horário de Brasília. Para gerar a versão de produção, use `npm run build`. Para gerar um HTML autônomo que abre diretamente no navegador, use `npm run export:demo` e compartilhe `dist/ChatDeaf.html`. Para exportar também a landing offline, rode `node scripts/export-demo.mjs --landing` e mantenha os dois HTMLs na mesma pasta.

## Roteiro para apresentar

1. Na tela inicial, clique em **Reescrever uma mensagem** e envie o texto preenchido. Depois escreva “Faça uma versão mais formal” na mesma conversa.
2. Volte ao início e experimente **Entender uma expressão** ou **Montar um plano de estudos**. O PDF fica em **Recursos → Pesquisa e estudos → Resumir PDF de exemplo**. O exemplo de Libras inclui links para a lei e o decreto.
3. Em **Minhas conversas**, retome ou renomeie uma conversa. Crie uma conta fictícia para ver o histórico local da conta, separadamente do histórico de visitante.
4. Em **Recursos → Planos**, simule a ativação do Premium. O perfil mostra o plano e permite simular o cancelamento. O painel demonstrativo mostra indicadores fictícios e permite editar limites de teste.

A demonstração usa respostas programadas e dados locais do navegador. O PDF de exemplo tem resumo predefinido. Arquivos próprios passam pela validação de formato e tamanho, e seu conteúdo não é lido nem enviado. Conta, recuperação de senha, assinaturas e painel são simulações. O protótipo não valida senhas nem armazena credenciais e não integra IA, busca em tempo real, pagamentos ou serviços de produção. Use dados fictícios.

## Usar IA com mensagens livres

Em `.env.ai.local`, configure `OPENAI_API_KEY` com uma chave de API da OpenAI. Você pode definir `OPENAI_MODEL` para escolher um modelo diferente de `gpt-4.1-mini`. Em seguida, execute `npm run dev:ai` e abra o endereço local indicado pelo Vite. O rodapé do chat mostra **IA conectada** quando a opção está habilitada.

O servidor local envia até 12 mensagens recentes de texto à API para manter o contexto e mantém a chave fora do navegador. Anexos continuam no fluxo de demonstração. O HTML exportado funciona como demonstração offline. Use o modo de IA em ambiente de desenvolvimento local, pois uma implantação pública exige autenticação e controle de uso no servidor.

## Publicar no Render

Crie um **Blueprint** no Render e selecione o repositório `joaslima538/chatdeaf`, na branch `main`. O arquivo `render.yaml` define um serviço Web no plano gratuito, com compilação, inicialização e verificação em `/healthz`. Quando solicitado, informe a chave no campo secreto `OPENAI_API_KEY` do Render.

A demonstração abre diretamente pela URL do serviço. A chave da OpenAI fica no servidor. Contas, assinaturas e painel continuam simulados.
