# TaskFlow — Gerenciador de Tarefas MERN

Aplicação web de gerenciamento de tarefas desenvolvida com a stack MERN (MongoDB, Express, React e Node.js). O sistema permite que usuários autenticados organizem tarefas em dashboards, acompanhem o andamento do trabalho e visualizem suas atividades em diferentes formatos.

## Sobre o projeto

Projeto acadêmico desenvolvido para aplicar conceitos de desenvolvimento web, construção de APIs REST, autenticação, persistência de dados, componentização e conteinerização.

## Integrantes

- **Neuan Sampaio** — GitHub: [@neuandev](https://github.com/neuandev)
- **Julio Henrique Rodrigues Fernandes** — Matrícula: 2024010001 — E-mail institucional: 2024010001@unicatolicaquixada.edu.br — GitHub: [@2024010001](https://github.com/2024010001)

## Funcionalidades

### Usuários e segurança
- Cadastro e autenticação de usuários.
- Login com token JWT.
- Senhas armazenadas com hash usando bcrypt.
- Rotas protegidas e dados associados ao usuário autenticado.
- Validação de dados recebidos pela API.

### Dashboards e tarefas
- Criação, listagem, edição e exclusão de tarefas.
- Criação, edição e organização de dashboards, incluindo o dashboard Geral.
- Alteração do status e reordenação de tarefas.
- Priorização de tarefas: baixa, média, alta e urgente.
- Definição e edição de datas de vencimento.
- Filtros por status e prioridade e busca de tarefas.
- Indicadores visuais de prioridade e tarefas vencidas.

### Formas de visualização
- **Tabela:** tarefas organizadas em linhas.
- **Quadro Kanban:** tarefas distribuídas por status, com movimentação entre colunas por arrastar e soltar.
- **Calendário:** organização das tarefas conforme suas datas de vencimento.

O quadro Kanban oferece realce visual durante o arraste e layout adaptável a telas menores. A reordenação de tarefas fica desabilitada quando filtros ou busca estão ativos, evitando alterações acidentais na ordem.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, Vite, React Router DOM, Axios, JavaScript e CSS |
| Backend | Node.js, Express, Mongoose |
| Banco de dados | MongoDB |
| Autenticação | JWT e bcrypt |
| Ambiente | Docker e Docker Compose |
| Testes | Node.js Test Runner |

## Estrutura principal

```text
gerenciador_de_tarefas_mern/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Requisitos

- Git.
- Docker Desktop com o mecanismo Docker em execução (recomendado).
- Alternativamente, Node.js compatível com os projetos e uma instância MongoDB local ou MongoDB Atlas.

## Executar com Docker Compose

1. Clone o repositório e entre na pasta:

```bash
git clone https://github.com/neuandev/gerenciador_de_tarefas_mern.git
cd gerenciador_de_tarefas_mern
```

2. Crie o arquivo de ambiente do backend a partir do exemplo:

**PowerShell:**
```powershell
Copy-Item backend/.env.example backend/.env
```

**Linux/macOS:**
```bash
cp backend/.env.example backend/.env
```

3. Abra `backend/.env` e configure um `JWT_SECRET` próprio, aleatório e forte, com pelo menos 32 caracteres. Não compartilhe esse valor nem envie o arquivo `.env` ao GitHub.

4. Na raiz do projeto, construa e inicie os serviços:

```bash
docker compose up -d --build
```

5. Confira o estado dos contêineres:

```bash
docker compose ps
```

Por padrão, o Compose disponibiliza:
- Frontend: http://localhost:5174
- API: http://localhost:3000
- MongoDB: acessível ao backend pela rede interna Docker em `mongodb://mongo:27017/trabalho_final`; a porta do banco não é publicada no host pelo Compose padrão.

Se a porta 5174 já estiver ocupada, ajuste a porta publicada do serviço frontend no `docker-compose.yml` local (por exemplo, `5175:80`) e acesse a porta escolhida. Não é necessário alterar a porta interna 80 do contêiner.

Para acompanhar os logs:

```bash
docker compose logs -f backend
```

Para parar os serviços:

```bash
docker compose down
```

O volume nomeado `dados` mantém os dados do MongoDB após a remoção dos contêineres. Evite `docker compose down -v` se quiser preservar o banco.

## Executar sem Docker

Configure `backend/.env` com uma URI de MongoDB acessível pelo computador. Para MongoDB local, por exemplo:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/trabalho_final
JWT_SECRET=sua_chave_aleatoria_com_pelo_menos_32_caracteres
```

Instale as dependências e inicie o backend:

```bash
cd backend
npm ci
npm run dev
```

Em outro terminal, instale as dependências e inicie o frontend:

```bash
cd frontend
npm ci
npm run dev
```

Use o endereço local informado pelo Vite no terminal. Quando o frontend e o backend forem executados fora do Docker, confirme também se as configurações de API e CORS correspondem às portas utilizadas.

## Testes do backend

Com os serviços Docker em execução, rode os testes de integração do backend:

```bash
docker compose exec backend npm test
```

Os testes exercitam fluxos da API, incluindo autenticação, perfil, dashboards e operações de tarefas. Para validar alterações, execute os testes novamente no ambiente atualizado e confira o resultado completo.

## Atividade prática de componentização

O repositório também contém uma página demonstrativa de componentização front-end, acessível pela rota:

`/atividade-frontend`

Ela utiliza componentes React reutilizáveis e dados simulados locais para demonstrar renderização de listas, busca, filtros e atualização de estado. Essa página é uma atividade independente do fluxo principal autenticado do gerenciador.

## Segurança e contribuição

- Nunca versione `backend/.env`, `frontend/.env`, tokens, senhas ou credenciais.
- Utilize `backend/.env.example` apenas como modelo, sem segredos reais.
- Antes de integrar alterações à branch principal, execute os testes e valide o build do frontend.
- Prefira branches de funcionalidade e Pull Requests para revisar mudanças.

## Autor

Desenvolvido como projeto acadêmico utilizando a stack MERN.
