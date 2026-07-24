using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace ControleGastos.Api.Models;

public class Transacao
{
    public int Id { get; set; }

    [Required(ErrorMessage = "A descrição é obrigatória.")]
    [StringLength(
        200,
        MinimumLength = 2,
        ErrorMessage = "A descrição deve possuir entre 2 e 200 caracteres."
    )]
    public string Descricao { get; set; } = string.Empty;

  [Range(
    0.01,
    999999999.99,
    ErrorMessage = "O valor deve ser maior que zero."
    )]
public decimal Valor { get; set; }

    [EnumDataType(
        typeof(TipoTransacao),
        ErrorMessage = "O tipo deve ser Despesa ou Receita."
    )]
    public TipoTransacao Tipo { get; set; }

    [Range(
        1,
        int.MaxValue,
        ErrorMessage = "O identificador da pessoa é obrigatório."
    )]
    public int PessoaId { get; set; }

    // Representa a pessoa relacionada à transação.
    // JsonIgnore evita referência circular nas respostas da API.
    [JsonIgnore]
    public Pessoa Pessoa { get; set; } = null!;
}