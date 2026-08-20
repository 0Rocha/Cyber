# Cyber — acompanhamento de estudos

App Next.js com **duas trilhas**:

- **Cybersecurity** — 8 módulos progressivos (fundamentos → prática em lab → especialização)
- **Programação** — stack JS/TS → Node/Express → PostgreSQL → React/Next

Troque a trilha no header. Progresso, XP e histórico são **independentes** por trilha. Em cada trilha, um módulo só desbloqueia quando o anterior estiver 100% concluído.

## Como rodar

```bash
cd cyber-studies
npm install
npm run db:build-curricula
npx prisma migrate reset --force
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

`migrate reset` aplica o schema, gera o client e roda o seed (com `RESET` implícito no reset). Para reseed sem apagar a migration:

```bash
# PowerShell
$env:RESET=1; npx prisma db seed
```

## Estrutura Cyber (resumo)

1. Fundamentos de Computação  
2. Redes  
3. Linux  
4. Fundamentos de Segurança  
5. Segurança de Redes  
6. Segurança Web  
7. Prática supervisionada (ferramentas só em lab)  
8. Trilhas de especialização  

Cada tópico segue: conceito → explicação → exemplo → demonstração → exercício → desafio → revisão.

Banco: SQLite (`prisma/dev.db`), um usuário local, sem login.
