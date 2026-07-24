import type {
  CriarPessoaInput,
  Pessoa,
} from "../types/Pessoa";

import type {
  CriarTransacaoInput,
  Transacao,
} from "../types/Transacao";

import type { ConsultaTotais } from "../types/Totais";

const API_URL = "http://localhost:5082/api";

interface ErroApi {
  mensagem?: string;
  title?: string;
  errors?: Record<string, string[]>;
}

async function obterMensagemErro(
  resposta: Response,
  mensagemPadrao: string
): Promise<string> {
  try {
    const dados = (await resposta.json()) as ErroApi;

    if (dados.mensagem) {
      return dados.mensagem;
    }

    if (dados.errors) {
      const mensagens = Object.values(dados.errors).flat();

      if (mensagens.length > 0) {
        return mensagens[0];
      }
    }

    return dados.title ?? mensagemPadrao;
  } catch {
    return mensagemPadrao;
  }
}

// Pessoas

export async function listarPessoas(): Promise<Pessoa[]> {
  const resposta = await fetch(`${API_URL}/pessoas`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as pessoas.");
  }

  return resposta.json();
}

export async function criarPessoa(
  dados: CriarPessoaInput
): Promise<Pessoa> {
  const resposta = await fetch(`${API_URL}/pessoas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  if (!resposta.ok) {
    throw new Error(
      await obterMensagemErro(
        resposta,
        "Não foi possível cadastrar a pessoa."
      )
    );
  }

  return resposta.json();
}

export async function excluirPessoa(id: number): Promise<void> {
  const resposta = await fetch(`${API_URL}/pessoas/${id}`, {
    method: "DELETE",
  });

  if (!resposta.ok) {
    throw new Error(
      await obterMensagemErro(
        resposta,
        "Não foi possível excluir a pessoa."
      )
    );
  }
}

// Transações

export async function listarTransacoes(): Promise<Transacao[]> {
  const resposta = await fetch(`${API_URL}/transacoes`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as transações.");
  }

  return resposta.json();
}

export async function criarTransacao(
  dados: CriarTransacaoInput
): Promise<Transacao> {
  const resposta = await fetch(`${API_URL}/transacoes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  if (!resposta.ok) {
    throw new Error(
      await obterMensagemErro(
        resposta,
        "Não foi possível cadastrar a transação."
      )
    );
  }

  return resposta.json();
}

// Totais

export async function consultarTotais(): Promise<ConsultaTotais> {
  const resposta = await fetch(`${API_URL}/totais`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os totais.");
  }

  return resposta.json();
}