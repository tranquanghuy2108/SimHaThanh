using System;
using EFCoreMySQL.DataContext;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace EFCoreMySQL.Migrations;

[DbContext(typeof(SIMCenterDbContext))]
[Migration("20261208000000_AddAppUserCreatedUtc")]
public class AddAppUserCreatedUtc : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(
            name: "CreatedUtc",
            table: "AppUser",
            type: "datetime(6)",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "CreatedUtc", table: "AppUser");
    }
}
