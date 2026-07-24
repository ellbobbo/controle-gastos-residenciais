namespace ControleGastos.Api.Dtos;

public class ConsultaTotaisDto
{
    public List<PessoaTotaisDto> Pessoas { get; set; }
        = new List<PessoaTotaisDto>();

    public decimal TotalReceitas { get; set; }

    public decimal TotalDespesas { get; set; }

    public decimal SaldoLiquido => TotalReceitas - TotalDespesas;
}