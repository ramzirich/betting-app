using BetTracker.Auth.Data;
using BetTracker.Auth.Extensions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddBetTrackerAuth(builder.Configuration);
builder.Services.AddControllers();

var app = builder.Build();

// In Development, apply pending migrations on start-up so the demo DB is ready to use.
// Roles are seeded unconditionally so registration (which assigns the "User" role) succeeds.
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;

    if (app.Environment.IsDevelopment())
    {
        await services.GetRequiredService<AuthDbContext>().Database.MigrateAsync();
    }

    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    foreach (var role in new[] { "User", "Admin" })
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new IdentityRole(role));
        }
    }
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
