import {
  useEffect,
  useState,
} from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import {
  criarTransacao,
  listarTransacoes,
} from "../services/api";

import type { Pessoa } from "../types/Pessoa";

import type {
  TipoTransacao,
  Transacao,
} from "../types/Transacao";

interface TransacoesSectionProps {
  pessoas: Pessoa[];
  onDadosAlterados: () => void;
}

export function TransacoesSection({
  pessoas,
  onDadosAlterados,
}: TransacoesSectionProps) {

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});


  const [transacoes, setTransacoes] = useState<Transacao[]>([]);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] =
    useState<TipoTransacao>("Despesa");
  const [pessoaId, setPessoaId] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const pessoaSelecionada = pessoas.find(
    (pessoa) => pessoa.id === Number(pessoaId)
  );

  const pessoaSelecionadaEhMenor =
    pessoaSelecionada !== undefined &&
    pessoaSelecionada.idade < 18;

  useEffect(() => {
    let componenteAtivo = true;

    async function carregarTransacoes() {
      try {
        setCarregando(true);
        setErro("");

        const dados = await listarTransacoes();

        if (componenteAtivo) {
          setTransacoes(dados);
        }
      } catch (erroCapturado) {
        if (componenteAtivo) {
          setErro(
            erroCapturado instanceof Error
              ? erroCapturado.message
              : "Ocorreu um erro inesperado."
          );
        }
      } finally {
        if (componenteAtivo) {
          setCarregando(false);
        }
      }
    }

    void carregarTransacoes();

    return () => {
      componenteAtivo = false;
    };
  }, [pessoas]);

  function handleSelecionarPessoa(
    event: ChangeEvent<HTMLSelectElement>
  ) {
    const novoPessoaId = event.target.value;

    setPessoaId(novoPessoaId);

    const novaPessoa = pessoas.find(
      (pessoa) => pessoa.id === Number(novoPessoaId)
    );

    if (novaPessoa && novaPessoa.idade < 18) {
      setTipo("Despesa");
    }
  }

  async function handleCadastrar(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErro("");
    setMensagem("Transação cadastrada com sucesso.");
    onDadosAlterados();

    const descricaoTratada = descricao.trim();
    const valorNumero = Number(valor);
    const pessoaIdNumero = Number(pessoaId);

    if (descricaoTratada.length < 2) {
      setErro(
        "A descrição deve possuir pelo menos 2 caracteres."
      );
      return;
    }

    if (!Number.isFinite(valorNumero) || valorNumero <= 0) {
      setErro("O valor deve ser maior que zero.");
      return;
    }

    if (!Number.isInteger(pessoaIdNumero) || pessoaIdNumero <= 0) {
      setErro("Selecione uma pessoa.");
      return;
    }

    if (
      pessoaSelecionadaEhMenor &&
      tipo === "Receita"
    ) {
      setErro(
        "Pessoas menores de 18 anos só podem cadastrar despesas."
      );
      return;
    }

    try {
      setSalvando(true);

      const novaTransacao = await criarTransacao({
        descricao: descricaoTratada,
        valor: valorNumero,
        tipo,
        pessoaId: pessoaIdNumero,
      });

      setTransacoes((transacoesAtuais) => [
        ...transacoesAtuais,
        novaTransacao,
      ]);

      setDescricao("");
      setValor("");
      setMensagem("Transação cadastrada com sucesso.");
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof Error
          ? erroCapturado.message
          : "Ocorreu um erro inesperado."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <section className="card">
      <h2>Transações</h2>

      {erro && <p className="mensagem erro">{erro}</p>}

      {mensagem && (
        <p className="mensagem sucesso">{mensagem}</p>
      )}

      {pessoas.length === 0 ? (
        <p>
          Cadastre uma pessoa antes de registrar transações.
        </p>
      ) : (
        <form
          className="formulario transacao-formulario"
          onSubmit={handleCadastrar}
        >
          <label>
            Descrição

            <input
              type="text"
              value={descricao}
              onChange={(event) =>
                setDescricao(event.target.value)
              }
              minLength={2}
              maxLength={200}
              placeholder="Ex.: Conta de energia"
              required
            />
          </label>

          <label>
            Valor

            <input
              type="number"
              value={valor}
              onChange={(event) =>
                setValor(event.target.value)
              }
              min="0.01"
              step="0.01"
              placeholder="0,00"
              required
            />
          </label>

          <label>
            Tipo

            <select
              value={tipo}
              onChange={(event) =>
                setTipo(
                  event.target.value as TipoTransacao
                )
              }
            >
              <option value="Despesa">Despesa</option>

              <option
                value="Receita"
                disabled={pessoaSelecionadaEhMenor}
              >
                Receita
              </option>
            </select>
          </label>

          <label>
            Pessoa

            <select
              value={pessoaId}
              onChange={handleSelecionarPessoa}
              required
            >
              <option value="">
                Selecione uma pessoa
              </option>

              {pessoas.map((pessoa) => (
                <option
                  key={pessoa.id}
                  value={pessoa.id}
                >
                  {pessoa.nome} · {pessoa.idade} anos
                </option>
              ))}
            </select>
          </label>

          <button type="submit" disabled={salvando}>
            {salvando
              ? "Cadastrando..."
              : "Cadastrar transação"}
          </button>
        </form>
      )}

      {pessoaSelecionadaEhMenor && (
        <p className="aviso-campo">
          A pessoa selecionada é menor de idade. Apenas
          despesas podem ser cadastradas.
        </p>
      )}

      <div className="titulo-lista titulo-transacoes">
        <h3>Transações cadastradas</h3>
        <span>{transacoes.length} registro(s)</span>
      </div>

      {carregando && <p>Carregando transações...</p>}

      {!carregando && transacoes.length === 0 && (
        <p>Nenhuma transação cadastrada.</p>
      )}

      <ul className="lista-transacoes">
        {transacoes.map((transacao) => (
          <li key={transacao.id}>
            <div className="dados-transacao">
              <strong>{transacao.descricao}</strong>

              <span>
                {transacao.pessoaNome} · Identificador{" "}
                {transacao.id}
              </span>
            </div>

            <div className="resumo-transacao">
              <span
                className={
                  transacao.tipo === "Receita"
                    ? "tipo-receita"
                    : "tipo-despesa"
                }
              >
                {transacao.tipo}
              </span>

              <strong>
                {formatadorMoeda.format(transacao.valor)}
              </strong>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
