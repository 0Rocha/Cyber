# Cyber — acompanhamento do plano de estudos

Aplicação web para seguir o plano de formação geral em Cybersecurity (6 módulos, 43 tópicos e 6 projetos). O conteúdo do plano não foi reescrito: veio do currículo original.

## Como rodar

No diretório `cyber-studies`:

```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## O que a app faz

- Dashboard: progresso, horas, streak, módulo atual e próxima atividade
- Plano hierárquico (módulo → tópico)
- Sessões com cronômetro e histórico
- Anotações e checklist por tópico
- XP e sequência de dias como feedback discreto

Banco: SQLite (`prisma/dev.db`), um usuário local, sem login.

`npx prisma db seed` não apaga progresso se o banco já tiver módulos. Para recomeçar: `RESET=1 npx prisma db seed` (no PowerShell: `$env:RESET=1; npx prisma db seed`).
