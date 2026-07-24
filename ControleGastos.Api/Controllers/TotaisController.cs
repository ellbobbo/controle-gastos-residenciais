using ControleGastos.Api.Data;
using ControleGastos.Api.Dtos;
using ControleGastos.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TotaisController : ControllerBase
{
    private readonly AppDbContext _context;

    public TotaisController(AppDbContext context)
    {
        _context = context;
    }

    // Lista os totais individuais de todas as pessoas
    // e calcula os totais gerais do sistema.
    [HttpGet]
    public async Task<ActionResult<ConsultaTotaisDto>> Consultar()
    {
        var pessoas = await _context.Pessoas
            .AsNoTracking()
            .OrderBy(pessoa => pessoa.Id)
            .Select(pessoa => new
            {
                pessoa.Id,
                pessoa.Nome
            })
            .ToListAsync();

        var transacoes = await _context.Transacoes
            .AsNoTracking()
            .Select(transacao => new
            {
                transacao.PessoaId,
                transacao.Tipo,
                transacao.Valor
            })
            .ToListAsync();

        var totaisPorPessoa = pessoas
            .Select(pessoa =>
            {
                var transacoesDaPessoa = transacoes
                    .Where(transacao =>
                        transacao.PessoaId == pessoa.Id
                    );

                var totalReceitas = transacoesDaPessoa
                    .Where(transacao =>
                        transacao.Tipo == TipoTransacao.Receita
                    )
                    .Sum(transacao => transacao.Valor);

                var totalDespesas = transacoesDaPessoa
                    .Where(transacao =>
                        transacao.Tipo == TipoTransacao.Despesa
                    )
                    .Sum(transacao => transacao.Valor);

                return new PessoaTotaisDto
                {
                    PessoaId = pessoa.Id,
                    Nome = pessoa.Nome,
                    TotalReceitas = totalReceitas,
                    TotalDespesas = totalDespesas
                };
            })
            .ToList();

        var resultado = new ConsultaTotaisDto
        {
            Pessoas = totaisPorPessoa,

            TotalReceitas = totaisPorPessoa.Sum(
                pessoa => pessoa.TotalReceitas
            ),

            TotalDespesas = totaisPorPessoa.Sum(
                pessoa => pessoa.TotalDespesas
            )
        };

        return Ok(resultado);
    }
}