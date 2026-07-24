using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TransacoesController : ControllerBase
{
    private readonly AppDbContext _context;

    public TransacoesController(AppDbContext context)
    {
        _context = context;
    }

    // Lista todas as transações e informa a pessoa relacionada.
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransacaoRespostaDto>>> Listar()
    {
        var transacoes = await _context.Transacoes
            .AsNoTracking()
            .OrderBy(transacao => transacao.Id)
            .Select(transacao => new TransacaoRespostaDto
            {
                Id = transacao.Id,
                Descricao = transacao.Descricao,
                Valor = transacao.Valor,
                Tipo = transacao.Tipo,
                PessoaId = transacao.PessoaId,
                PessoaNome = transacao.Pessoa.Nome
            })
            .ToListAsync();

        return Ok(transacoes);
    }

    // Consulta uma transação pelo identificador.
    [HttpGet("{id:int}")]
    public async Task<ActionResult<TransacaoRespostaDto>> ObterPorId(int id)
    {
        var transacao = await _context.Transacoes
            .AsNoTracking()
            .Where(transacao => transacao.Id == id)
            .Select(transacao => new TransacaoRespostaDto
            {
                Id = transacao.Id,
                Descricao = transacao.Descricao,
                Valor = transacao.Valor,
                Tipo = transacao.Tipo,
                PessoaId = transacao.PessoaId,
                PessoaNome = transacao.Pessoa.Nome
            })
            .FirstOrDefaultAsync();

        if (transacao is null)
        {
            return NotFound(new
            {
                mensagem = "Transação não encontrada."
            });
        }

        return Ok(transacao);
    }

    // Cadastra uma transação após verificar as regras de negócio.
    [HttpPost]
    public async Task<ActionResult<TransacaoRespostaDto>> Criar(
        CriarTransacaoDto dto
    )
    {
        if (!Enum.IsDefined(dto.Tipo))
        {
            return BadRequest(new
            {
                mensagem = "O tipo deve ser Despesa ou Receita."
            });
        }

        var pessoa = await _context.Pessoas
            .FirstOrDefaultAsync(pessoa => pessoa.Id == dto.PessoaId);

        if (pessoa is null)
        {
            return BadRequest(new
            {
                mensagem = "A pessoa informada não está cadastrada."
            });
        }

        if (
            pessoa.Idade < 18 &&
            dto.Tipo == TipoTransacao.Receita
        )
        {
            return BadRequest(new
            {
                mensagem = "Pessoas menores de 18 anos só podem cadastrar despesas."
            });
        }

        var descricao = dto.Descricao.Trim();

        if (string.IsNullOrWhiteSpace(descricao))
        {
            return BadRequest(new
            {
                mensagem = "A descrição é obrigatória."
            });
        }

        var transacao = new Transacao
        {
            Descricao = descricao,
            Valor = dto.Valor,
            Tipo = dto.Tipo,
            PessoaId = pessoa.Id
        };

        _context.Transacoes.Add(transacao);
        await _context.SaveChangesAsync();

        var resposta = new TransacaoRespostaDto
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            PessoaId = pessoa.Id,
            PessoaNome = pessoa.Nome
        };

        return CreatedAtAction(
            nameof(ObterPorId),
            new { id = transacao.Id },
            resposta
        );
    }
}