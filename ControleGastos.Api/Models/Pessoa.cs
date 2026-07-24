using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace ControleGastos.Api.Models;

public class Pessoa
{
    public int Id { get; set; }

    [Required(ErrorMessage = "O nome é obrigatório.")]
    [StringLength(
        100,
        MinimumLength = 2,
        ErrorMessage = "O nome deve possuir entre 2 e 100 caracteres."
    )]
    public string Nome { get; set; } = string.Empty;

    [Range(0, 130, ErrorMessage = "A idade deve estar entre 0 e 130 anos.")]
    public int Idade { get; set; }

    // Uma pessoa pode possuir várias transações.
    [JsonIgnore]
    public ICollection<Transacao> Transacoes { get; set; }
        = new List<Transacao>();
}