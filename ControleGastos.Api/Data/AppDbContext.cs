using ControleGastos.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Pessoa> Pessoas => Set<Pessoa>();
    public DbSet<Transacao> Transacoes => Set<Transacao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Salva o enum como texto no banco:
        // "Despesa" ou "Receita".
        modelBuilder.Entity<Transacao>()
            .Property(transacao => transacao.Tipo)
            .HasConversion<string>();

        // Configura o relacionamento:
        // uma pessoa possui várias transações.
        modelBuilder.Entity<Transacao>()
            .HasOne(transacao => transacao.Pessoa)
            .WithMany(pessoa => pessoa.Transacoes)
            .HasForeignKey(transacao => transacao.PessoaId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
