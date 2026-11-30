export const COPY = {
  hook: {
    question: 'Why is *nothing* shipping?',
    clutter: ['localhost:3000', 'docker compose up', 'npm ERR! peer dep', '.env.local', 'localhost:4000', 'brew install postgres', 'port 5432 in use', 'README.md', 'tail -f api.log', 'kill -9 4021'],
  },
  reveal: { sub: 'Ship the thing, not the setup.' },
  steps: [
    { title: 'Point it at *your repo.*', sub: 'One command. No config.', typed: 'acme init ./my-app', out: ['found 6 services', 'wrote acme.toml'] },
    { title: 'It builds *everything.*', sub: 'Every service, wired up.', typed: 'acme up', out: ['api      ready  :4000', 'web      ready  :3000'] },
    { title: 'You *ship.*', sub: 'Preview links on every push.', typed: 'acme ship', out: ['preview  acme.dev/pr-42', 'checks   passed'] },
  ],
  scale: { title: 'One repo or *forty.*', sub: 'Same command.', count: 40, unit: 'services up' },
} as const;
