import './style.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import { Accessibility, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Check, ChevronsUpDown, CircleHelp, Copy, Crown, Eye, EyeOff, FilePenLine, GraduationCap, HandHeart, House, Info, Layers, Lightbulb, Menu, MessageCircle, MessageSquareText, MessagesSquare, PanelsTopLeft, Paperclip, Pencil, Plus, Search, Sparkles, Trash2, UserRound, X, LayoutDashboard } from 'lucide-static';

const icons = {
  'accessibility': Accessibility,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight,
  'book-open': BookOpen,
  'check': Check,
  'chevrons-up-down': ChevronsUpDown,
  'circle-help': CircleHelp,
  'copy': Copy,
  'crown': Crown,
  'eye': Eye,
  'eye-off': EyeOff,
  'file-pen-line': FilePenLine,
  'graduation-cap': GraduationCap,
  'hand-heart': HandHeart,
  'house': House,
  'info': Info,
  'layers': Layers,
  'lightbulb': Lightbulb,
  'menu': Menu,
  'message-circle': MessageCircle,
  'message-square-text': MessageSquareText,
  'messages-square': MessagesSquare,
  'panels-top-left': PanelsTopLeft,
  'paperclip': Paperclip,
  'pencil': Pencil,
  'plus': Plus,
  'search': Search,
  'sparkles': Sparkles,
  'trash-2': Trash2,
  'user-round': UserRound,
  'x': X,
  'layout-dashboard': LayoutDashboard,
};
const icon = name => '<span class="icon" aria-hidden="true">' + icons[name] + '</span>';
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const temporaryStorage = new Map();
function read(key, fallback) {
  if (temporaryStorage.has(key)) return JSON.parse(temporaryStorage.get(key));
  try {
    return JSON.parse(localStorage.getItem('chatdeaf-' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  const json = JSON.stringify(value);
  try {
    localStorage.setItem('chatdeaf-' + key, json);
    temporaryStorage.delete(key);
  } catch {
    temporaryStorage.set(key, json);
  }
}
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const tools = [
  {id:'writing', icon:'file-pen-line', title:'Revisar um texto', description:'Organize suas ideias e deixe sua mensagem mais clara.', color:'blue', prompt:'Revise este texto mantendo meu jeito de escrever: '},
  {id:'understand', icon:'lightbulb', title:'Entender uma informação', description:'Veja explicações simples, com exemplos do dia a dia.', color:'violet', prompt:'Explique em português simples: '},
  {id:'research', icon:'search', title:'Planejar uma pesquisa', description:'Estruture seus estudos e encontre fontes para começar.', color:'green', prompt:'Ajude a planejar uma pesquisa sobre: '}
];
const examples = [
  ['writing','Reescrever uma mensagem','Revise esta mensagem: oi professora amanhã não vou aula tenho consulta pode mandar atividade'],
  ['understand','Entender uma expressão','Explique em português simples o que significa “dar um jeito”.'],
  ['research','Montar um plano de estudos','Ajude a planejar uma pesquisa sobre a história da Libras no Brasil.']
];
let profile = read('profile', null);
let threads = read('threads-' + (profile?.email || 'visitante'), []);
let active = null, page = 'home', mode = null, draft = '', attachment = null, menu = false, pending = new Set();
const current = () => threads.find(thread => thread.id === active);
const save = () => write('threads-' + (profile?.email || 'visitante'), threads);
const toast = message => {
  const node = dialog.open ? dialog.querySelector('.dialog-status') : document.querySelector('#toast');
  node.textContent = message;
  node.classList.add('visible');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove('visible'), 3000);
};
function brand() {
  return '<span class="brand-mark">' + icon('hand-heart') + '</span><span>ChatDeaf<span class="brand-ia">.ia</span><small>Seu jeito de conversar</small></span>';
}
function nav(id, name, symbol) {
  return '<button class="nav-item ' + (page === id ? 'selected' : '') + '" data-page="' + id + '"' + (page === id ? ' aria-current="page"' : '') + '>' + icon(symbol) + name + '</button>';
}
function sidebar() {
  return '<aside class="sidebar ' + (menu ? 'open' : '') + '"><button class="brand" data-page="home" aria-label="ChatDeaf.ia, início">' + brand() +
    '</button><button class="new" data-action="new">' + icon('plus') + ' Nova conversa</button><nav aria-label="Menu principal"><p class="nav-label">ESPAÇO DE TRABALHO</p>' +
    nav('home','Início','house') + nav('history','Minhas conversas','messages-square') + nav('writing','Português e escrita','book-open') + nav('research','Pesquisa e estudos','graduation-cap') +
    '<p class="nav-label explore">CONHEÇA</p>' + nav('plans','Planos','layers') + nav('about','Sobre o ChatDeaf','info') + nav('admin','Painel demonstrativo','layout-dashboard') +
    '</nav><div class="sidebar-bottom"><button class="account-link" data-action="account"><span class="avatar">' + (profile ? escape(profile.name.charAt(0).toUpperCase()) : icon('user-round')) + '</span><span><strong>' +
    escape(profile?.name || 'Visitante') + '</strong><small>' + (profile ? 'Meu perfil' : 'Acesse sua conta') + '</small></span>' + icon('chevrons-up-down') + '</button></div></aside>';
}
function rail() {
  return '<aside class="rail" aria-label="Conta e planos"><section class="panel account-panel"><span class="tile blue">' + icon('user-round') + '</span><h2>' +
    (profile ? 'Sua conta' : 'Acesse sua conta') + '</h2><p>' + (profile ? 'Gerencie seu perfil e sua assinatura.' : 'Entre para continuar suas conversas e guardar seu histórico.') + '</p>' +
    '<button class="primary wide" data-action="account">' + (profile ? 'Meu perfil' : 'Entrar na conta') + icon('arrow-right') + '</button>' +
    (profile ? '' : '<button class="text-button wide" data-action="register">Criar conta</button>') +
    '</section><section class="panel plan-panel"><span class="tile violet">' + icon('layers') + '</span><h2>Conheça os planos</h2><p>Escolha como quer usar o ChatDeaf.ia.</p><div class="plan-mini"><button data-page="plans">' + icon('layers') + ' Gratuito</button><button class="premium-mini" data-page="plans">' + icon('crown') + ' Premium</button></div><button class="outline wide" data-page="plans">Comparar planos ' + icon('arrow-right') + '</button></section>' +
    '<div class="rail-note">' + icon('accessibility') + '<p>Feito com foco na acessibilidade da comunidade surda brasileira.</p></div></aside>';
}
function hero() {
  return '<section class="hero"><div class="hero-copy"><div class="hero-kicker">' + icon('sparkles') + ' ASSISTENTE DE IA ACESSÍVEL</div><h1>Olá! Como posso<br class="desktop-break"> ajudar você hoje?</h1><p>Escreva do seu jeito. Vamos organizar suas ideias juntos.</p></div><div class="hero-art" aria-hidden="true"><div class="orbit one"></div><div class="orbit two"></div><div class="hero-chat">' + icon('hand-heart') + '</div><span class="art-spark">' + icon('sparkles') + '</span><span class="art-dot"></span></div></section>';
}
function toolCard(tool) {
  return '<button class="tool-card" data-tool="' + tool.id + '"><span class="tile ' + tool.color + '">' + icon(tool.icon) + '</span><span class="tool-arrow">' + icon('arrow-up-right') + '</span><strong>' + tool.title + '</strong><small>' + tool.description + '</small></button>';
}
function home() {
  return hero() + '<section class="quick"><h2>Comece por aqui</h2><div class="tools">' + tools.map(toolCard).join('') + '</div></section><section class="quick examples-home"><h2>Experimente com um exemplo</h2><div class="example-chips">' + examples.map(([,label], index) => '<button class="outline" data-example="' + index + '">' + icon('message-square-text') + ' ' + label + '</button>').join('') + '<button class="outline" data-action="sample-file">' + icon('paperclip') + ' Resumir PDF de exemplo</button></div></section>';
}
function composer() {
  return '<div class="composer-area"><form id="composer"><div class="composer-meta">' +
    (mode ? '<button type="button" class="chip" data-action="clear-mode">' + icon(tools.find(item => item.id === mode).icon) + ' ' + tools.find(item => item.id === mode).title + ' ' + icon('x') + '</button>' : '') +
    (attachment ? '<button type="button" class="chip" data-action="clear-file">' + icon('paperclip') + ' ' + escape(attachment.name) + ' ' + icon('x') + '</button>' : '') +
    '</div><div class="composer-row"><input id="file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" hidden><button type="button" class="attach icon-button" data-action="attach" aria-label="Anexar PDF ou imagem" title="Anexar PDF ou imagem">' + icon('paperclip') +
    '</button><textarea id="message" rows="1" aria-label="Sua mensagem" placeholder="Escreva sua mensagem do seu jeito...">' + escape(draft) +
    '</textarea><button class="send" type="button" data-action="send" aria-label="Enviar mensagem" title="Enviar mensagem"' +
    (pending.has(active) ? ' disabled' : '') + '>' + icon('arrow-up') + '</button></div></form><p class="composer-note">' + (__CHAT_AI__ ? 'IA conectada · Mensagens de texto enviadas ao provedor' : 'Demonstração interativa · Respostas simuladas') + (temporaryStorage.size ? ' · Alterações temporárias nesta aba' : '') + '</p></div>';
}
function conversation() {
  const thread = current();
  return '<div class="thread-heading"><div><span class="section-kicker">CONVERSA</span><h1>' + escape(thread.title) + '</h1></div><button class="outline" data-rename="' + thread.id + '">' + icon('pencil') + ' Renomear</button></div><section class="messages" aria-label="Mensagens">' +
    thread.messages.map((message, index) => '<article class="message ' + message.role + '">' +
      (message.role === 'assistant' ? '<span class="message-logo">' + icon('hand-heart') + '</span>' : '') + '<div><strong>' + (message.role === 'assistant' ? 'ChatDeaf.ia' : 'Você') + '</strong><p>' + escape(message.text) + '</p>' +
      (message.file ? '<small class="file-label">' + icon('paperclip') + ' ' + escape(message.file) + '</small>' : '') +
      (message.sources?.length ? '<div class="sources"><strong>Fontes para consultar</strong>' + message.sources.map(source => '<a href="' + source[1] + '" target="_blank" rel="noopener noreferrer">' + escape(source[0]) + ' ' + icon('arrow-up-right') + '</a>').join('') + '</div>' : '') +
      (message.role === 'assistant' ? '<div class="message-actions"><button class="text-button copy" data-copy="' + index + '">' + icon('copy') + ' Copiar resposta</button><button class="text-button" data-edit="' + index + '">Editar para copiar</button></div>' : '') + '</div></article>').join('') +
    (pending.has(thread.id) ? '<div class="message assistant typing"><span class="message-logo">' + icon('hand-heart') +
      '</span><div><strong>ChatDeaf.ia</strong><div class="thinking" role="status">Digitando… <span class="typing-dots" aria-hidden="true"><span></span><span></span><span></span></span></div></div></div>' : '') + '</section>';
}
function heading(title, description, kicker = 'CHATDEAF.IA') {
  return '<div class="page-heading"><span class="section-kicker">' + kicker + '</span><h1>' + title + '</h1><p>' + description + '</p></div>';
}
function history() {
  return heading('Minhas conversas','Retome uma conversa ou organize seu histórico.') + '<section class="panel history">' + (threads.length ? threads.map(thread => '<div class="history-row"><button data-thread="' + thread.id + '">' + icon('message-circle') + '<span>' + escape(thread.title) + '<small>' + new Date(thread.date).toLocaleDateString('pt-BR') + '</small></span></button><button class="icon-button" data-rename="' + thread.id + '" aria-label="Renomear conversa">' + icon('pencil') + '</button><button class="icon-button" data-delete="' + thread.id + '" aria-label="Excluir conversa">' + icon('trash-2') + '</button></div>').join('') : '<div class="empty">' + icon('messages-square') + '<h2>Seu histórico começa aqui</h2><p>As conversas que você iniciar aparecerão aqui.</p><button class="primary" data-action="new">Nova conversa</button></div>') + '</section>';
}
function plans() {
  return heading('Escolha seu plano','Compare os recursos do ChatDeaf.ia. Valores e limites serão definidos antes do lançamento.') + '<div class="plans-grid">' +
    [['Gratuito','layers','Para experimentar o assistente.',['Conversas e histórico','Apoio à escrita em português','Pesquisa e anexos com franquia básica']],['Premium','crown','Para quem estuda e pesquisa com frequência.',['Tudo do Gratuito','Franquia ampliada de mensagens','Mais pesquisas e anexos']]].map(([name,symbol,description,features]) => '<section class="panel price-card"><span class="tile ' + (name === 'Premium' ? 'violet':'blue') + '">' + icon(symbol) + '</span><h2>' + name + '</h2><p>' + description + '</p><strong class="price">' + (name === 'Premium' ? 'Valor a definir' : 'R$ 0') + '</strong><ul>' + features.map(feature => '<li>' + icon('check') + ' ' + feature + '</li>').join('') + '</ul><button class="' + (name === 'Premium' ? 'primary':'outline') + ' wide" data-action="' + (name === 'Premium' ? 'checkout':'new') + '">' + (name === 'Premium' ? 'Simular assinatura' : 'Começar grátis') + '</button></section>').join('') + '</div>';
}
function section() {
  if (page === 'chat' && current()) return conversation();
  if (page === 'history') return history();
  if (page === 'plans') return plans();
  if (page === 'admin') return heading('Painel administrativo','Dados fictícios para visualizar o acompanhamento de contas, assinaturas e uso.') +
    '<div class="tools section-tools admin-metrics"><section class="panel"><h2>Usuários</h2><strong class="price">128</strong><p>Contas de exemplo</p></section><section class="panel"><h2>Assinaturas ativas</h2><strong class="price">24</strong><p>Plano Premium</p></section><section class="panel"><h2>Consumo</h2><strong class="price">1.204</strong><p>Mensagens no mês</p></section></div>' +
    '<section class="panel about-panel"><h2>Assinaturas de exemplo</h2><div class="admin-table"><table><thead><tr><th scope="col">Conta</th><th scope="col">Plano</th><th scope="col">Pagamento</th></tr></thead><tbody><tr><td>Marina A.</td><td>Premium</td><td><span class="state good">Ativo</span></td></tr><tr><td>Lucas R.</td><td>Premium</td><td><span class="state waiting">Pendente</span></td></tr><tr><td>Renata S.</td><td>Gratuito</td><td><span class="state">Cancelado</span></td></tr></tbody></table></div></section>' +
    '<section class="panel about-panel admin-settings"><h2>Limites de uso</h2><p>Valores de teste para o plano Gratuito. As alterações ficam neste navegador.</p><button class="outline" data-action="limits">' + icon('pencil') + ' Editar limites</button></section>';
  if (page === 'about') return heading('Seu jeito de conversar','O ChatDeaf.ia apoia a comunidade surda brasileira na escrita, na compreensão de informações e nos estudos.') + '<section class="panel about-panel"><h2>Escreva do seu jeito</h2><p>Se Libras é sua primeira língua, você pode escrever em português com as palavras que tem em mente. Peça uma explicação simples, organize suas ideias ou escolha uma versão mais formal quando precisar.</p><h2>O que você pode experimentar</h2><p>Revisão de textos, explicações com exemplos, roteiros de pesquisa e o fluxo de envio de PDF e imagens.</p><button class="primary" data-action="new">Experimentar o assistente</button></section>';
  if (page === 'writing' || page === 'research') {
    const writing = page === 'writing';
    return heading(writing ? 'Português e escrita' : 'Pesquisa e estudos', writing ? 'Organize uma mensagem, revise um texto ou entenda uma expressão.' : 'Entenda um assunto e organize as próximas etapas do seu estudo.') +
      '<div class="tools section-tools">' + tools.filter(tool => writing ? tool.id !== 'research' : tool.id !== 'writing').map(toolCard).join('') + '</div><section class="panel example-panel"><h2>Experimente um exemplo</h2>' +
      examples.map(([kind,label], index) => (writing ? kind !== 'research' : kind !== 'writing') ? '<button class="example" data-example="' + index + '">' + icon('message-square-text') + ' ' + label + ' ' + icon('arrow-up-right') + '</button>' : '').join('') + '</section>';
  }
  return home();
}
const titles = {home:'Início',chat:'Conversa',history:'Minhas conversas',writing:'Português e escrita',research:'Pesquisa e estudos',plans:'Planos',about:'Sobre',admin:'Painel demonstrativo'};
function render(restoreFocus = false) {
  const hasComposer = ['home','chat','writing','research'].includes(page);
  app.innerHTML = sidebar() + (menu ? '<button class="menu-overlay" data-action="menu" aria-label="Fechar menu"></button>' : '') +
    '<div class="workspace"><header class="topbar"><div><button class="icon-button menu-toggle" data-action="menu" aria-label="Abrir menu" aria-expanded="' + menu + '">' + icon('menu') + '</button><span class="crumb">' + icon('panels-top-left') + ' <span>' + titles[page] + '</span></span></div><div><span class="demo-indicator"><span></span> Protótipo</span><button class="icon-button help" data-action="help" aria-label="Ajuda" title="Ajuda">' + icon('circle-help') + '</button></div></header><div class="layout"><main id="main" class="' + (hasComposer ? 'with-composer' : '') + '"><div class="main-content">' + section() + '</div>' + (hasComposer ? composer() : '') + '</main>' + rail() + '</div></div>';
  if (restoreFocus) {
    const input = document.querySelector('#message');
    input?.focus();
    input?.setSelectionRange(draft.length, draft.length);
  }
  if (page === 'chat') {
    const scroller = document.querySelector('.main-content');
    scroller.scrollTop = scroller.scrollHeight;
  }
}
function go(destination) {
  page = destination;
  menu = false;
  if (destination === 'home') { active = null; mode = null; attachment = null; draft = ''; }
  render();
}
function modal(title, content) {
  dialog.innerHTML = '<div class="dialog-title"><h2>' + title + '</h2><button type="button" class="icon-button" data-action="close" aria-label="Fechar">' + icon('x') + '</button></div>' + content + '<p class="dialog-status" role="status"></p>';
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('input, textarea, button.primary')?.focus();
}
function auth(kind = 'login') {
  if (kind === 'login' && profile) {
    modal('Meu perfil','<form data-form="profile"><label>Nome<input name="name" required value="' + escape(profile.name) + '"></label><label>E-mail<input value="' + escape(profile.email) + '" readonly></label><p>Plano atual <strong>' + (profile.premium ? 'Premium' : 'Gratuito') + '</strong></p><button class="primary wide">Salvar perfil</button></form>' +
      (profile.premium ? '<button class="text-button wide" data-action="cancel-plan">Cancelar assinatura simulada</button>' : '') + '<button class="text-button wide" data-action="logout">Sair da conta</button>');
    return;
  }
  const register = kind === 'register', reset = kind === 'reset';
  modal(reset ? 'Recuperar senha' : register ? 'Criar conta' : 'Acesse sua conta',
    '<p>Use dados fictícios para experimentar. A conta é simulada neste navegador.</p><form data-form="' + kind + '">' +
    (register ? '<label>Nome<input name="name" required autocomplete="off" placeholder="Como podemos chamar você?"></label>' : '') +
    '<label>E-mail<input name="email" type="email" required autocomplete="off" placeholder="voce@exemplo.com"></label>' +
    (reset ? '' : '<label>Senha de demonstração<span class="password-field"><input name="password" type="password" required minlength="4" autocomplete="off" placeholder="Pelo menos 4 caracteres"><button type="button" class="icon-button" data-action="password" aria-label="Mostrar senha">' + icon('eye') + '</button></span></label>') +
    '<button class="primary wide">' + (reset ? 'Simular recuperação' : register ? 'Criar conta' : 'Entrar') + '</button></form>' +
    '<div class="dialog-links">' + (kind === 'login' ? '<button class="text-button" data-action="register">Criar conta</button><button class="text-button" data-action="reset">Esqueci minha senha</button>' : '<button class="text-button" data-action="account">Voltar para entrar</button>') + '</div>');
}
const revisionRequest = /^(?:por favor,?\s+)?(?:revise|revisar|corrija|corrigir|reescreva|reescrever|melhore|melhorar|formalize|formalizar)\b/i;
const formalFollowUp = /^(?:(?:faça|faca|quero|pode fazer|deixe|reescreva)(?:\s+(?:uma|em|a))?\s+)?(?:versão\s+)?mais formal[.!?]?$/i;
function revisionSource(text) {
  if (!revisionRequest.test(text)) return text;
  return text
    .replace(revisionRequest, '')
    .replace(/^\s*(?:(?:este|esse|o|esta|essa|a|meu|minha)\s+(?:texto|frase|mensagem))?\s*(?:mantendo meu jeito de escrever)?\s*:?\s*/i, '')
    .trim();
}
function revise(original, formal) {
  if (!original) return {text:'Cole a mensagem que você quer revisar. Posso ajudar a organizar as ideias ou sugerir uma versão mais formal, se você pedir.'};

  let revised = original.trim().replace(/[ \t]+/g, ' ')
    .replace(/\b(?:to|tô)\b/gi, 'estou')
    .replace(/\btá\b/gi, 'está')
    .replace(/\bnao\b/gi, 'não')
    .replace(/\bamanha\b/gi, 'amanhã')
    .replace(/\b(?:vc|você)\b/gi, 'você')
    .replace(/\bqdo\b/gi, 'quando')
    .replace(/\bpq\b/gi, 'porque')
    .replace(/\b(?:pra|pro) escola\b/gi, 'para a escola')
    .replace(/\b(vou|ir|fui)\s+(?:a\s+|à\s+)?aula\b/gi, '$1 à aula')
    .replace(/\b(oi|olá|ola)\s*,?\s+(professor(?:a)?|mãe|pai)(?=\s|[,.!]|$)[,.!]?[ \t]*/gi, '$1, $2! ')
    .replace(/\b(doente|cansad[oa])\s+(não vou)\b/gi, '$1 e $2')
    .replace(/\b(?:amanhã\s+)?não vou à aula tenho consulta\b/i, match =>
      (/^amanhã/i.test(match) ? 'Amanhã ' : '') + 'não vou conseguir ir à aula porque tenho uma consulta')
    .replace(/\s+(?:pode|poderia)\s+(?:me\s+)?mandar\s+(?:a\s+)?atividade[.!?]?$/i, '. Você pode me mandar a atividade?')
    .trim();

  if (formal) {
    revised = revised
      .replace(/^oi,/i, 'Olá,')
      .replace(/\b(?:não vou conseguir ir|não vou) à aula\b/gi, 'não poderei comparecer à aula')
      .replace(/\bVocê pode me mandar a atividade\?/gi, 'Poderia me enviar a atividade, por favor?');
  }
  revised = revised.replace(/(^|[.!?]\s+)(\p{L})/gu, (_, prefix, letter) => prefix + letter.toLocaleUpperCase('pt-BR'));
  if (!/[.!?]$/.test(revised)) revised += '.';
  const intro = formal ? 'Versão mais formal' : 'Aqui vai uma versão mais clara, mantendo um tom de conversa.';
  return {text:intro + '\n\n' + revised + (formal ? '' : '\n\nSe quiser, peça uma versão mais formal.')};
}
function answer(text, kind, attachment, previous) {
  const file = attachment?.name;
  const lower = text.toLocaleLowerCase('pt-BR');
  if (attachment?.sample || (previous?.sample && /onde|quando|horário|horario|resum/.test(lower))) {
    return {text:'Resumo do PDF de exemplo\n\nO clube de leitura se reúne na biblioteca da escola às quartas-feiras, às 15h. Qualquer estudante pode participar. No primeiro encontro, o grupo vai escolher o texto que vai ler junto.\n\nEm outras palavras: se quiser participar, vá à biblioteca na quarta-feira às 15h. Você pode ir sem levar um livro.'};
  }
  if (file) return {text:'Recebi o anexo “' + file + '”.\n\nNa versão integrada, você poderá pedir um resumo, fazer perguntas sobre partes do arquivo ou solicitar uma explicação em português simples. Nesta demonstração, o conteúdo do arquivo não é analisado.'};
  if (formalFollowUp.test(text) && previous && (revisionRequest.test(previous.text) || kind === 'writing')) {
    return revise(revisionSource(previous.text), true);
  }
  if (revisionRequest.test(text) || kind === 'writing') {
    return revise(revisionSource(text), /^formaliz/i.test(text));
  }
  if (/dar um jeito/.test(lower)) return {text:'“Dar um jeito” significa encontrar uma solução para um problema, mesmo se o caminho ainda não estiver claro.\n\nExemplo: “Meu computador quebrou, mas vou dar um jeito de entregar o trabalho.” Aqui a pessoa quer dizer que vai procurar uma alternativa, como usar outro computador.'};
  if (lower.includes('história da libras')) return {text:'Vamos dividir sua pesquisa sobre Libras em três partes.\n\n1. Contexto histórico — pesquise a educação de surdos no Brasil e a trajetória do INES.\n2. Reconhecimento legal — leia a Lei nº 10.436/2002 e identifique o que ela reconhece.\n3. Aplicação — confira como o Decreto nº 5.626/2005 trata o ensino e o uso da Libras.\n\nAnote de onde veio cada informação e escreva um pequeno resumo com suas palavras.',sources:[['Lei nº 10.436/2002','https://www.planalto.gov.br/ccivil_03/leis/2002/l10436.htm'],['Decreto nº 5.626/2005','https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2005/decreto/d5626.htm']]};
  if (kind === 'research' || /pesquis|estud/.test(lower)) return {text:'Um jeito de organizar a pesquisa é começar por uma pergunta clara.\n\n1. Escreva o que você quer descobrir.\n2. Separe três palavras-chave do tema.\n3. Compare duas fontes e anote o que elas dizem em comum.\n4. Resuma com suas palavras e guarde os links.\n\nUma biblioteca digital pública pode ser um ponto de partida.',sources:[['Portal Domínio Público','https://www.gov.br/mec/pt-br/assuntos/dominio-publico']]};
  return {text:'Posso ajudar a explicar uma expressão, organizar um texto ou montar um roteiro de estudo.\n\nQual parte de “' + text.slice(0,140) + '” você quer entender melhor? Se quiser experimentar uma resposta completa, peça para explicar a expressão “dar um jeito”.'};
}
async function send() {
  const message = document.querySelector('#message').value.trim();
  if (pending.has(active)) return;
  if (!message && !attachment) {
    document.querySelector('#message').focus();
    toast('Escreva uma mensagem ou anexe um arquivo para enviar.');
    return;
  }
  const useAI = __CHAT_AI__ && !attachment;
  if (useAI && message.length > 8000) {
    toast('Divida o texto em mensagens de até 8.000 caracteres.');
    return;
  }
  let thread = page === 'chat' ? current() : null;
  if (!thread) {
    thread = {id:(globalThis.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random().toString(36).slice(2)),title:(message || attachment.name).slice(0,56),date:Date.now(),messages:[]};
    threads.unshift(thread); active = thread.id;
  }
  const previous = thread.messages.slice().reverse().find(item => item.role === 'user');
  const selectedMode = mode;
  const simulated = useAI ? null : answer(message, mode, attachment, previous);
  const sentAttachment = Boolean(attachment);
  thread.messages.push({role:'user',text:message || 'Ajude-me a entender este anexo.',file:attachment?.name,sample:attachment?.sample});
  pending.add(thread.id);
  const owner = profile?.email || 'visitante';
  save();
  draft = ''; attachment = null; page = 'chat';
  render(true);
  let response = simulated;
  let error;
  if (useAI) {
    try {
      const messages = thread.messages.slice(-12).filter(item => !item.file && !item.attachmentResponse)
        .map(({ role, text }) => ({ role, text: text.slice(0, 8000) }));
      const result = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, mode: selectedMode })
      });
      const data = await result.json();
      if (!result.ok || !data.text) throw new Error(data.error || 'A IA está indisponível. Tente novamente.');
      response = { text: data.text };
    } catch (failure) {
      error = failure.message;
    }
  } else {
    await new Promise(resolve => setTimeout(resolve, 1050));
  }

  {
    pending.delete(thread.id);
    const visible = owner === (profile?.email || 'visitante');
    const stored = visible ? threads : read('threads-' + owner, []);
    const target = stored.find(item => item.id === thread.id);
    if (target) {
      if (error) {
        target.messages.pop();
      } else {
        target.messages.push({role:'assistant',...response,attachmentResponse:sentAttachment});
      }
      write('threads-' + owner, stored);
    }
    if (visible && active === thread.id && page === 'chat') {
      if (error && !draft) draft = message;
      render(Boolean(error) || document.activeElement?.id === 'message');
      if (error) toast('Não consegui responder. ' + error);
    }
  }
}
function switchProfile(next) {
  profile = next;
  write('profile', profile);
  threads = read('threads-' + (profile?.email || 'visitante'), []);
  dialog.close();
  go('home');
}
document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {page: destination, action, tool, example, thread, rename, delete: remove, copy} = button.dataset;
  if (destination) return go(destination);
  if (tool || example !== undefined) {
    const selected = examples[example];
    mode = tool || selected[0];
    draft = selected ? selected[2] : tools.find(item => item.id === tool).prompt;
    render(true);
  }
  if (thread) { active = thread; mode = null; draft = ''; attachment = null; go('chat'); }
  if (rename) {
    const item = threads.find(entry => entry.id === rename);
    modal('Renomear conversa','<form data-form="rename" data-id="' + rename + '"><label>Nome da conversa<input name="title" maxlength="100" required value="' + escape(item.title) + '"></label><button class="primary wide">Salvar nome</button></form>');
  }
  if (remove) modal('Excluir conversa','<p>A conversa e as referências aos anexos serão removidas deste navegador.</p><form data-form="delete" data-id="' + remove + '"><button class="danger wide">Excluir conversa</button></form><button class="text-button wide" data-action="close">Cancelar</button>');
  if (button.dataset.edit !== undefined) {
    const response = current().messages[Number(button.dataset.edit)].text;
    modal('Editar resposta para copiar','<form data-form="edit-copy"><label>Sua versão<textarea name="response" rows="8" required>' + escape(response) + '</textarea></label><button class="primary wide">Copiar minha versão</button></form>');
  }
  if (copy !== undefined) {
    try { await navigator.clipboard.writeText(current().messages[Number(copy)].text); toast('Resposta copiada.'); }
    catch { toast('A cópia automática está indisponível. Você pode selecionar o texto.'); }
  }
  switch (action) {
    case 'send': send(); break;
    case 'new': go('home'); document.querySelector('#message').focus(); break;
    case 'menu': menu = !menu; render(); document.querySelector(menu ? '.sidebar .selected, .sidebar .brand' : '.menu-toggle')?.focus(); break;
    case 'attach': document.querySelector('#file').click(); break;
    case 'sample-file':
      mode = 'understand'; draft = 'Resuma este PDF em português simples.';
      attachment = {name:'guia-clube-de-leitura.pdf',sample:true};
      render(true);
      break;
    case 'clear-mode': mode = null; render(true); break;
    case 'clear-file': attachment = null; render(true); break;
    case 'limits': {
      const limits = read('demo-limits', {messages:30, searches:10, files:5});
      modal('Limites do plano Gratuito','<form data-form="limits"><label>Mensagens por mês<input name="messages" type="number" min="0" required value="' + limits.messages + '"></label><label>Pesquisas por mês<input name="searches" type="number" min="0" required value="' + limits.searches + '"></label><label>Anexos por mês<input name="files" type="number" min="0" required value="' + limits.files + '"></label><button class="primary wide">Salvar limites de teste</button></form>');
      break;
    }
    case 'help': modal('Como usar o ChatDeaf.ia','<p>Escreva no campo de mensagem ou escolha um dos atalhos. Use Enter para enviar e Shift + Enter para adicionar uma linha.</p><p>Você também pode abrir os exemplos em Português e escrita ou Pesquisa e estudos.</p><button class="primary wide" data-action="close">Entendi</button>'); break;
    case 'account': auth(); break;
    case 'register': auth('register'); break;
    case 'reset': auth('reset'); break;
    case 'close': dialog.close(); break;
    case 'password': {
      const field = dialog.querySelector('[name=password]');
      field.type = field.type === 'password' ? 'text' : 'password';
      button.setAttribute('aria-label', field.type === 'text' ? 'Ocultar senha' : 'Mostrar senha');
      button.innerHTML = icon(field.type === 'text' ? 'eye-off' : 'eye');
      break;
    }
    case 'logout': switchProfile(null); toast('Você saiu da conta de demonstração.'); break;
    case 'checkout':
      if (!profile) {
        modal('Simular assinatura','<p>Entre com uma conta de demonstração para acompanhar a ativação do Premium no perfil.</p><button class="primary wide" data-action="account">Entrar na conta</button>');
      } else if (profile.premium) {
        auth();
      } else {
        modal('Assinar Premium','<p>Confira como funciona a ativação do Premium. A demonstração não pede cartão nem realiza cobrança.</p><form data-form="premium"><button class="primary wide">Confirmar assinatura simulada</button></form>');
      }
      break;
    case 'cancel-plan': modal('Cancelar Premium','<p>Seu perfil voltará ao plano Gratuito nesta demonstração.</p><form data-form="cancel-plan"><button class="danger wide">Confirmar cancelamento</button></form>'); break;
  }
});
document.addEventListener('input', event => {
  if (event.target.id === 'message') draft = event.target.value;
});
document.addEventListener('change', event => {
  if (event.target.id !== 'file') return;
  const file = event.target.files[0];
  if (!file) return;
  if (!['application/pdf','image/png','image/jpeg','image/webp'].includes(file.type)) {
    toast('Use um arquivo PDF, PNG, JPEG ou WebP.');
    return;
  }
  if (file.size > 10 * 1024 * 1024 || !file.size) {
    toast('Escolha um arquivo com conteúdo e de até 10 MB.');
    return;
  }
  attachment = {name:file.name}; render(true);
});
document.addEventListener('keydown', event => {
  if (event.target.id === 'message' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault(); send();
  }
  if (menu && event.key === 'Escape' && !dialog.open) {
    menu = false; render(); document.querySelector('.menu-toggle')?.focus();
  }
});
document.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'composer') return send();
  const data = new FormData(form);
  const accounts = read('accounts', {});
  switch (form.dataset.form) {
    case 'login':
    case 'register': {
      const email = String(data.get('email')).trim().toLowerCase();
      const name = String(data.get('name') || '').trim();
      if (form.dataset.form === 'register' && !name) return toast('Informe seu nome.');
      if (form.dataset.form === 'register' && accounts[email]) return toast('Já existe uma conta local com este e-mail. Entre para continuar.');
      const account = accounts[email] || {email,name:name || email.split('@')[0],premium:false};
      accounts[email] = account;
      write('accounts', accounts);
      switchProfile(account);
      toast('Conta de demonstração conectada.');
      break;
    }
    case 'edit-copy':
      try { await navigator.clipboard.writeText(String(data.get('response'))); dialog.close(); toast('Sua versão foi copiada.'); }
      catch { toast('Selecione e copie o texto para usar sua versão.'); }
      break;
    case 'limits':
      write('demo-limits', Object.fromEntries(['messages','searches','files'].map(key => [key, Number(data.get(key))])));
      dialog.close(); toast('Limites de teste salvos.');
      break;
    case 'reset':
      modal('Solicitação simulada','<p>Na plataforma integrada, este passo enviaria um link de recuperação por e-mail.</p><button class="primary wide" data-action="account">Voltar para entrar</button>');
      break;
    case 'rename': {
      const title = String(data.get('title')).trim();
      if (!title) return toast('Informe um nome para a conversa.');
      threads.find(item => item.id === form.dataset.id).title = title;
      save(); dialog.close(); render(); toast('Conversa renomeada.');
      break;
    }
    case 'delete':
      threads = threads.filter(item => item.id !== form.dataset.id);
      save(); dialog.close(); render(); toast('Conversa excluída.');
      break;
    case 'profile':
    case 'premium':
    case 'cancel-plan': {
      const kind = form.dataset.form;
      const name = kind === 'profile' ? String(data.get('name')).trim() : profile.name;
      if (!name) return toast('Informe seu nome.');
      profile = {...profile,name,premium:kind === 'profile' ? profile.premium : kind === 'premium'};
      accounts[profile.email] = profile;
      write('accounts', accounts); write('profile', profile);
      dialog.close(); render();
      toast(kind === 'profile' ? 'Perfil atualizado.' : kind === 'premium' ? 'Premium ativado na demonstração.' : 'O plano Gratuito foi reativado.');
      if (kind !== 'profile') auth();
      break;
    }
  }
});
render();
