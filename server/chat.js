const instructions = `Você é o assistente do ChatDeaf.ia. Responda em português do Brasil, com clareza, respeitando o jeito de escrever da pessoa.
Se a pessoa pedir revisão ou selecionar o modo de escrita, entregue uma versão pronta para usar, preservando fatos, intenção e tom. Use linguagem mais formal apenas quando solicitada. Se ela pedir um ajuste na mensagem anterior, use o contexto da conversa.
Responda diretamente a perguntas e pedidos gerais. Se uma mensagem puder ser tanto um pedido quanto um texto para revisar, faça uma pergunta curta quando necessário. Explique termos com exemplos simples. Não invente detalhes, fontes, nem diga que pesquisou na web ou leu anexos.`;

export function chatMiddleware({ apiKey, model, requestModel = fetch }) {
  return async (req, res, next) => {
    if (req.url !== '/api/chat') return next();
    const reply = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(body));
    };

    if (req.method !== 'POST') return reply(405, { error: 'Use POST.' });
    if (!apiKey) return reply(503, { error: 'A IA ainda não foi configurada.' });
    if (req.headers['sec-fetch-site'] === 'cross-site' || req.headers.origin &&
        !['http://', 'https://'].some(protocol => req.headers.origin === protocol + req.headers.host)) {
      return reply(403, { error: 'Origem não permitida.' });
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
      return reply(415, { error: 'Envie os dados em JSON.' });
    }

    let payload;
    try {
      const chunks = [];
      let total = 0;
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        total += chunk.length;
        if (total > 128 * 1024) {
          req.resume();
          return reply(413, { error: 'A conversa é grande demais para enviar.' });
        }
        chunks.push(chunk);
      }
      payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return reply(400, { error: 'Mensagem inválida.' });
    }

    const { messages, mode } = payload ?? {};
    if (!Array.isArray(messages) || !messages.length || messages.length > 12 ||
        messages.at(-1)?.role !== 'user' ||
        !messages.every(message => ['user', 'assistant'].includes(message?.role) &&
          typeof message.text === 'string' && message.text.trim() && message.text.length <= 8000)) {
      return reply(400, { error: 'Envie uma mensagem de até 8.000 caracteres.' });
    }

    try {
      const result = await requestModel('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          model,
          store: false,
          max_output_tokens: 700,
          instructions: instructions + (mode === 'writing' ? ' A pessoa selecionou apoio à escrita.' : ''),
          input: messages.map(({ role, text }) => ({ role, content: text }))
        })
      });
      if (!result.ok) return reply(502, { error: 'O provedor de IA está indisponível. Confira a configuração e tente novamente.' });
      const data = await result.json();
      const text = (data.output ?? []).filter(item => item.type === 'message')
        .flatMap(item => item.content ?? []).filter(item => item.type === 'output_text' || item.type === 'refusal')
        .map(item => item.text ?? item.refusal).join('\n').trim();
      if (!text) return reply(502, { error: 'A IA retornou uma resposta vazia. Tente novamente.' });
      return reply(200, { text });
    } catch {
      return reply(502, { error: 'A conexão com a IA falhou. Tente novamente.' });
    }
  };
}
