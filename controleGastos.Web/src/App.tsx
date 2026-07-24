import { TotaisSection } from "./components/TotaisSection";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";


import {
  criarPessoa,
  excluirPessoa,
  listarPessoas,
} from "./services/api";

import type { Pessoa } from "./types/Pessoa";

import { TransacoesSection } from "./components/TransacoesSection";

function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState<number | null>(null);

  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [atualizacaoTotais, setAtualizacaoTotais] =
    useState(0);

    function atualizarTotais() {
      setAtualizacaoTotais((valorAtual) => valorAtual + 1);
}   

  async function carregarPessoas() {
    try {
      setErro("");

      const dados = await listarPessoas();
      setPessoas(dados);
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof Error
          ? erroCapturado.message
          : "Ocorreu um erro inesperado."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarPessoas();
  }, []);

  async function handleCadastrar(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setErro("");
    setMensagem("");

    const nomeTratado = nome.trim();
    const idadeNumero = Number(idade);

    if (nomeTratado.length < 2) {
      setErro("O nome deve possuir pelo menos 2 caracteres.");
      return;
    }

    if (
      !Number.isInteger(idadeNumero) ||
      idadeNumero < 0 ||
      idadeNumero > 130
    ) {
      setErro("Informe uma idade válida entre 0 e 130 anos.");
      return;
    }

    try {
      setSalvando(true);

      const novaPessoa = await criarPessoa({
        nome: nomeTratado,
        idade: idadeNumero,
      });

      setPessoas((pessoasAtuais) => [
        ...pessoasAtuais,
        novaPessoa,
      ]);

      setNome("");
      setIdade("");
      setMensagem("Pessoa cadastrada com sucesso.");
      atualizarTotais();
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

  async function handleExcluir(pessoa: Pessoa) {
    const confirmou = window.confirm(
      `Deseja excluir ${pessoa.nome}? As transações dessa pessoa também serão apagadas.`
    );

    if (!confirmou) {
      return;
    }

    try {
      setErro("");
      setMensagem("");
      setExcluindoId(pessoa.id);

      await excluirPessoa(pessoa.id);

      setPessoas((pessoasAtuais) =>
        pessoasAtuais.filter(
          (pessoaAtual) => pessoaAtual.id !== pessoa.id
        )
      );

      setMensagem("Pessoa excluída com sucesso.");
      atualizarTotais();
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof Error
          ? erroCapturado.message
          : "Ocorreu um erro inesperado."
      );
    } finally {
      setExcluindoId(null);
    }

    function atualizarTotais() {
  setAtualizacaoTotais((valorAtual) => valorAtual + 1);
}
  }

  return (
    <main className="container">
      <header className="cabecalho">
        <h1>Controle de Gastos Residenciais</h1>
        <p>Cadastro e gerenciamento de pessoas.</p>
      </header>

      {erro && <p className="mensagem erro">{erro}</p>}

      {mensagem && (
        <p className="mensagem sucesso">{mensagem}</p>
      )}

      <section className="card">
        <h2>Cadastrar pessoa</h2>

        <form
          className="formulario"
          onSubmit={handleCadastrar}
        >
          <label>
            Nome

            <input
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              minLength={2}
              maxLength={100}
              placeholder="Digite o nome"
              required
            />
          </label>

          <label>
            Idade

            <input
              type="number"
              value={idade}
              onChange={(event) => setIdade(event.target.value)}
              min={0}
              max={130}
              placeholder="Digite a idade"
              required
            />
          </label>

          <button type="submit" disabled={salvando}>
            {salvando ? "Cadastrando..." : "Cadastrar"}
          </button>
        </form>
      </section>

      <section className="card">
        <div className="titulo-lista">
          <h2>Pessoas cadastradas</h2>
          <span>{pessoas.length} registro(s)</span>
        </div>

        {carregando && <p>Carregando...</p>}

        {!carregando && pessoas.length === 0 && (
          <p>Nenhuma pessoa cadastrada.</p>
        )}

        <ul className="lista-pessoas">
          {pessoas.map((pessoa) => (
            <li key={pessoa.id}>
              <div>
                <strong>{pessoa.nome}</strong>
                <span>
                  {pessoa.idade} anos · Identificador {pessoa.id}
                </span>
              </div>

              <button
                type="button"
                className="botao-excluir"
                disabled={excluindoId === pessoa.id}
                onClick={() => void handleExcluir(pessoa)}
              >
                {excluindoId === pessoa.id
                  ? "Excluindo..."
                  : "Excluir"}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <TransacoesSection
        pessoas={pessoas}
        onDadosAlterados={atualizarTotais}
      />

      <TotaisSection atualizacao={atualizacaoTotais} />

    </main>
  );
}

export default App;