using System;
using EFCoreMySQL.DataContext;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace EFCoreMySQL.Migrations;

[DbContext(typeof(SIMCenterDbContext))]
[Migration("20261208020000_AddCmsRefreshGrace")]
public class AddCmsRefreshGrace : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(name: "PreviousTokenHash", table: "AuthSessions",
            type: "varchar(64)", maxLength: 64, nullable: true);
        migrationBuilder.AddColumn<DateTime>(name: "PreviousTokenExpiresUtc", table: "AuthSessions",
            type: "datetime(6)", nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "PreviousTokenHash", table: "AuthSessions");
        migrationBuilder.DropColumn(name: "PreviousTokenExpiresUtc", table: "AuthSessions");
    }
}
