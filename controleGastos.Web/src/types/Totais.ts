export interface PessoaTotais {
  pessoaId: number;
  nome: string;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

export interface ConsultaTotais {
  pessoas: PessoaTotais[];
  totalReceitas: number;
  totalDespesas: number;
  saldoLiquido: number;
}