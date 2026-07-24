# Controle de Gastos Residenciais

Aplicação web para cadastro de pessoas, registro de receitas e despesas e consulta de totais financeiros por pessoa e de toda a residência.

## Funcionalidades

### Pessoas

- Cadastro de pessoas com nome e idade.
- Listagem das pessoas cadastradas.
- Exclusão de pessoas.
- Ao excluir uma pessoa, todas as suas transações também são removidas.

### Transações

- Cadastro de receitas e despesas.
- Associação da transação a uma pessoa existente.
- Validação de valor maior que zero.
- Pessoas menores de 18 anos podem registrar somente despesas.
- Listagem das transações cadastradas.

### Totais

- Total de receitas por pessoa.
- Total de despesas por pessoa.
- Saldo individual.
- Total geral de receitas.
- Total geral de despesas.
- Saldo líquido geral.
- Pessoas sem transações também aparecem na consulta, com valores zerados.

## Tecnologias utilizadas

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- SQLite

### Frontend

- React
- TypeScript
- Vite
- CSS

## Estrutura do projeto

```text
projeto-gastos-residenciais/
├── ControleGastos.Api/
│   ├── Controllers/
│   ├── Data/
│   ├── Dtos/
│   ├── Migrations/
│   ├── Models/
│   └── Program.cs
│
├── controleGastos.Web/
│   └── src/
│       ├── components/
│       ├── services/
│       └── types/
│
├── dotnet-tools.json
├── .gitignore
└── README.md