export interface Pessoa {
  id: number;
  nome: string;
  idade: number;
}

export interface CriarPessoaInput {
  nome: string;
  idade: number;
}