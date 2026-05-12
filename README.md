# Front-end React – Sistema de Reservas de Salas

## Responsabilidade na Arquitetura
Este serviço é a **interface web do usuário** no sistema de reservas de salas. Atua como o **frontend SPA (Single Page Application)** que consome APIs dos backends C# (autenticação) e Python (reservas).

**Principais responsabilidades:**
- Interface de cadastro e login de usuários
- Gerenciamento visual de reservas (CRUD completo)
- Validação de formulários no lado do cliente
- Armazenamento local de tokens de autenticação
- Exibição de mensagens de erro e feedback ao usuário
- Navegação protegida por autenticação (rotas privadas)
- Comunicação com múltiplos backends via Axios

## Tecnologias e Justificativas

### **React 18.2.0**
**Justificativa:** Biblioteca JavaScript mais popular para construção de interfaces de usuário. Obrigatório conforme requisitos do projeto. Oferece:
- Componentização reutilizável
- Virtual DOM para performance otimizada
- Hooks para gerenciamento de estado
- Ecossistema maduro e vasta comunidade

### **TypeScript**
**Justificativa:** Superset do JavaScript que adiciona tipagem estática. Obrigatório conforme requisitos do projeto. Benefícios:
- Detecção de erros em tempo de desenvolvimento
- Autocomplete e IntelliSense no VS Code
- Refatoração mais segura
- Documentação implícita via tipos

### **Vite 5.4.21**
**Justificativa:** Build tool moderno e extremamente rápido. Oferece:
- Hot Module Replacement (HMR) instantâneo
- Build otimizado com Rollup
- Configuração mínima (zero-config)
- Suporte nativo a TypeScript e JSX

### **React Router DOM 6.22.0**
**Justificativa:** Biblioteca padrão para roteamento no React. Permite:
- Navegação entre páginas (Login, Register, Reservas)
- Rotas protegidas que exigem autenticação
- Redirecionamentos automáticos
- Integração com future flags para React Router v7

### **Axios 1.6.7**
**Justificativa:** Cliente HTTP robusto para comunicação com APIs. Vantagens sobre fetch nativo:
- Interceptors para adicionar tokens automaticamente
- Tratamento de erros mais consistente
- Transformação automática de JSON
- Cancelamento de requisições
- Instâncias configuráveis para múltiplos backends

### **Tailwind CSS 3.4.1**
**Justificativa:** Framework CSS utility-first para estilização rápida e consistente. Benefícios:
- Desenvolvimento ágil sem sair do HTML/JSX
- Design system consistente (espaçamentos, cores, tipografia)
- Otimização automática (purge de classes não utilizadas)
- Responsividade com classes mobile-first
- Customização via tailwind.config.js

### **Context API do React**
**Justificativa:** Gerenciamento de estado global nativo do React para autenticação. Evita prop drilling e permite acesso ao usuário logado em qualquer componente.

## Pré-requisitos
- **Node.js 18** ou superior ([Download](https://nodejs.org/))
- **npm** (incluído no Node.js)
- **Git**
- **Backends rodando:**
  - Backend C# em http://localhost:5000
  - Backend Python em http://localhost:8000

## Passos para Rodar Localmente

### 1. Navegar até o diretório do projeto
```powershell
cd c:\Users\fabio\Desktop\meu-projeto-fullstack\frontend-react
```

### 2. Instalar dependências
```powershell
npm install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:

```env
# URL do backend C# (Autenticação)
VITE_AUTH_API_URL=http://localhost:5000/api/auth

# URL do backend Python (Reservas)
VITE_RESERVAS_API_URL=http://localhost:8000/api
```

⚠️ **IMPORTANTE:** Variáveis de ambiente no Vite devem começar com `VITE_` para serem expostas ao código do cliente.

### 4. Executar servidor de desenvolvimento
```powershell
npm run dev
```

O servidor iniciará em: **http://localhost:5173**

### 5. Acessar aplicação
Abra o navegador e acesse: **http://localhost:5173**

**Fluxo de uso:**
1. Registrar novo usuário
2. Fazer login
3. Visualizar lista de reservas
4. Criar nova reserva (selecionar local, sala, horário)
5. Editar ou excluir reservas existentes

### 6. Build para produção (opcional)
```powershell
npm run build
```
Arquivos otimizados serão gerados na pasta `dist/`.

## Configuração de Variáveis de Ambiente

### Variáveis Obrigatórias (.env)

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `VITE_AUTH_API_URL` | URL base do backend C# de autenticação | `http://localhost:5000/api/auth` |
| `VITE_RESERVAS_API_URL` | URL base do backend Python de reservas | `http://localhost:8000/api` |

### Como usar em produção

Para produção, crie arquivo `.env.production`:

```env
VITE_AUTH_API_URL=https://api.seudominio.com/api/auth
VITE_RESERVAS_API_URL=https://reservas.seudominio.com/api
```

## Estrutura do Projeto

```
frontend-react/

├── src/
│   ├── components/
│   │   ├── ProtectedRoute.tsx # HOC para rotas protegidas
│   │   └── ReservaModal.tsx   # Modal de criação/edição de reservas
│   ├── contexts/
│   │   └── AuthContext.tsx    # Context API para autenticação global
│   ├── pages/
│   │   ├── Login.tsx          # Página de login
│   │   ├── Register.tsx       # Página de cadastro
│   │   └── ReservasList.tsx   # Página principal (lista de reservas)
│   ├── services/
│   │   ├── api.ts             # Instância Axios para backend C#
│   │   └── reservasApi.ts     # Instância Axios para backend Python
│   ├── types/
│   │   └── index.ts           # Definições de tipos TypeScript
│   ├── App.tsx                # Componente raiz e roteamento
│   ├── main.tsx               # Ponto de entrada da aplicação
│   └── index.css              # Estilos globais e Tailwind
├── index.html                 # Template HTML base
├── .env                       # Variáveis de ambiente (criar manualmente)
├── package.json               # Dependências e scripts npm
├── tsconfig.json              # Configuração TypeScript
├── vite.config.ts             # Configuração Vite
└── tailwind.config.js         # Configuração Tailwind CSS
```

## Funcionalidades Implementadas

### **Autenticação**
- ✅ Cadastro de usuários com validação de email/senha
- ✅ Login com armazenamento de token no localStorage
- ✅ Logout com limpeza de token
- ✅ Persistência de sessão (token sobrevive a refresh da página)
- ✅ Redirecionamento automático para login se não autenticado
- ✅ Autocomplete configurado em campos de senha

### **Gerenciamento de Reservas**
- ✅ Listagem de todas as reservas do usuário
- ✅ Criação de nova reserva com validação de campos
- ✅ Edição de reserva existente
- ✅ Exclusão individual de reserva
- ✅ Exclusão em lote (batch delete) de múltiplas reservas
- ✅ Seleção de local e sala (dropdowns dinâmicos)
- ✅ Controle de café (checkbox e quantidade)
- ✅ Validação de conflito de horário com mensagens detalhadas

### **UX/UI**
- ✅ Design responsivo (mobile-first)
- ✅ Mensagens de erro claras e contextuais
- ✅ Modal para criação/edição de reservas
- ✅ Formatação de datas em pt-BR (dd/mm/yyyy hh:mm)
- ✅ Preservação de timezone local (sem conversão UTC)
- ✅ Feedback visual de loading
- ✅ Estilização consistente com Tailwind CSS

## Padrões Adotados

### **Componentização**
Componentes reutilizáveis e isolados (`ReservaModal`, `ProtectedRoute`) seguindo princípio de responsabilidade única.

### **Context API para Estado Global**
`AuthContext` gerencia estado de autenticação, evitando prop drilling e centralizando lógica de login/logout.

### **Protected Routes (HOC)**
Higher-Order Component `ProtectedRoute` protege rotas privadas, redirecionando não autenticados para login.

### **Axios Interceptors**
Interceptor automático adiciona token JWT no header `Authorization` de todas as requisições ao backend Python.

### **Type Safety com TypeScript**
Interfaces e tipos definem contratos claros entre componentes e APIs, prevenindo erros em tempo de execução.

### **Environment Variables**
Configurações sensíveis (URLs de API) isoladas em `.env`, permitindo diferentes configurações por ambiente.

### **React Router v7 Future Flags**
Preparação para migração futura com flags `v7_startTransition` e `v7_relativeSplatPath`.

### **Formulários Controlados**
Todos os formulários usam estado React controlado, permitindo validação em tempo real.

## Scripts NPM Disponíveis

| Script | Comando | Descrição |
|--------|---------|-----------|
| `dev` | `vite` | Inicia servidor de desenvolvimento (http://localhost:5173) |
| `build` | `tsc && vite build` | Compila TypeScript e gera build de produção |
| `lint` | `eslint . --ext ts,tsx` | Verifica erros de linting no código |
| `preview` | `vite preview` | Preview da build de produção localmente |

## Fluxo de Autenticação

1. **Usuário acessa /login**
2. **Submete credenciais** → Request para `POST /api/auth/login` (backend C#)
3. **Backend C# retorna** `{ accessToken, refreshToken, user }`
4. **Frontend armazena** token e user no `localStorage`
5. **AuthContext atualiza** estado global (usuário logado)
6. **Redirect para /reservas** (rota protegida)
7. **Todas as requisições ao Python** incluem header `Authorization: Bearer {token}`
8. **Backend Python valida** token JWT e processa requisição

## Troubleshooting

### Erro: "CORS policy: No 'Access-Control-Allow-Origin' header"
Verifique se os backends C# e Python estão rodando e com CORS configurado para `http://localhost:5173`.

### Erro: 401 Unauthorized ao acessar /reservas
1. Verifique se fez login corretamente
2. Abra DevTools (F12) → Application → Local Storage → verifique se `accessToken` existe
3. Verifique se o token não expirou (validade: 15 minutos)
4. Teste fazer novo login

### Erro: "Cannot GET /reservas"
Isso ocorre se tentar acessar URL diretamente em produção. Configure servidor web para redirecionar todas as rotas para `index.html` (SPA routing).

### Dropdown de salas vazio
Execute o script de seed no backend Python:
```powershell
cd ..\backend-python-reservas
python seed_data.py
```

### Mensagem: "Conflito de horário!"
Comportamento esperado! Você está tentando criar reserva em horário já ocupado na mesma sala. Ajuste os horários ou escolha outra sala.

### Build falha com erro TypeScript
Verifique erros de tipo com:
```powershell
npm run lint
```

## Melhorias Futuras (Sugestões)

- [ ] Refresh token automático antes da expiração
- [ ] Loading spinners em operações assíncronas
- [ ] Toast notifications (biblioteca react-toastify)
- [ ] Paginação da lista de reservas
- [ ] Filtros por sala, data, responsável
- [ ] Calendário visual para visualização de reservas
- [ ] Exportação de reservas para PDF/Excel
- [ ] Testes unitários (Jest + React Testing Library)
- [ ] Testes E2E (Playwright ou Cypress)
- [ ] Internacionalização (i18n) para múltiplos idiomas
- [ ] Dark mode