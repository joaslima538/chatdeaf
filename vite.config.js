import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { chatMiddleware } from './server/chat.js';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OPENAI_');
  const apiKey = command === 'serve' && mode === 'ai' ? env.OPENAI_API_KEY : '';
  return {
    build: {
      modulePreload: { polyfill: false },
      rollupOptions: {
        input: {
          landing: fileURLToPath(new URL('./index.html', import.meta.url)),
          chat: fileURLToPath(new URL('./chat/index.html', import.meta.url))
        }
      }
    },
    define: { __CHAT_AI__: JSON.stringify(Boolean(apiKey) || (command === 'build' && mode === 'render')) },
    plugins: [{
      name: 'chatdeaf-ai',
      configureServer(server) {
        if (apiKey) server.middlewares.use(chatMiddleware({
          apiKey,
          model: env.OPENAI_MODEL || 'gpt-4.1-mini'
        }));
      }
    }]
  };
});
