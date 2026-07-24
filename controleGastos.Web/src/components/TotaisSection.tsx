import { useEffect, useState } from "react";

import { consultarTotais } from "../services/api";

import type { ConsultaTotais } from "../types/Totais";

interface TotaisSectionProps {
  atualizacao: number;
}

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function TotaisSection({
  atualizacao,
}: TotaisSectionProps) {
  const [totais, setTotais] =
    useState<ConsultaTotais | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let componenteAtivo = true;

    async function carregarTotais() {
      try {
        setCarregando(true);
        setErro("");

        const dados = await consultarTotais();

        if (componenteAtivo) {
          setTotais(dados);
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

    void carregarTotais();

    return () => {
      componenteAtivo = false;
    };
  }, [atualizacao]);

  if (carregando) {
    return (
      <section className="card">
        <h2>Consulta de totais</h2>
        <p>Carregando totais...</p>
      </section>
    );
  }

  if (erro) {
    return (
      <section className="card">
        <h2>Consulta de totais</h2>
        <p className="mensagem erro">{erro}</p>
      </section>
    );
  }

  if (!totais) {
    return null;
  }

  return (
    <section className="card">
      <div className="titulo-lista">
        <div>
          <h2>Consulta de totais</h2>
          <p className="subtitulo">
            Receitas, despesas e saldo por pessoa.
          </p>
        </div>

        <span>{totais.pessoas.length} pessoa(s)</span>
      </div>

      {totais.pessoas.length === 0 ? (
        <p>Nenhuma pessoa cadastrada.</p>
      ) : (
        <div className="tabela-container">
          <table className="tabela-totais">
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Receitas</th>
                <th>Despesas</th>
                <th>Saldo</th>
              </tr>
            </thead>

            <tbody>
              {totais.pessoas.map((pessoa) => (
                <tr key={pessoa.pessoaId}>
                  <td>
                    <strong>{pessoa.nome}</strong>

                    <span className="identificador">
                      ID {pessoa.pessoaId}
                    </span>
                  </td>

                  <td className="valor-receita">
                    {formatadorMoeda.format(
                      pessoa.totalReceitas
                    )}
                  </td>

                  <td className="valor-despesa">
                    {formatadorMoeda.format(
                      pessoa.totalDespesas
                    )}
                  </td>

                  <td
                    className={
                      pessoa.saldo >= 0
                        ? "valor-receita"
                        : "valor-despesa"
                    }
                  >
                    {formatadorMoeda.format(pessoa.saldo)}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <th>Total geral</th>

                <th className="valor-receita">
                  {formatadorMoeda.format(
                    totais.totalReceitas
                  )}
                </th>

                <th className="valor-despesa">
                  {formatadorMoeda.format(
                    totais.totalDespesas
                  )}
                </th>

                <th
                  className={
                    totais.saldoLiquido >= 0
                      ? "valor-receita"
                      : "valor-despesa"
                  }
                >
                  {formatadorMoeda.format(
                    totais.saldoLiquido
                  )}
                </th>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}