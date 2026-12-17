using System;
using EFCoreMySQL.DataContext;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace EFCoreMySQL.Migrations;

[DbContext(typeof(SIMCenterDbContext))]
[Migration("20261205000000_AddAuthSessions")]
public class AddAuthSessions : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "AuthSessions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                UserId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                TokenHash = table.Column<string>(type: "varchar(64)", maxLength: 64, nullable: false),
                ExpiresUtc = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                RevokedUtc = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                CreatedUtc = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                ClientType = table.Column<string>(type: "varchar(16)", maxLength: 16, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AuthSessions", x => x.Id);
                table.ForeignKey("FK_AuthSessions_AppUser_UserId", x => x.UserId, "AppUser", "Id", onDelete: ReferentialAction.Cascade);
            });
        migrationBuilder.CreateIndex("IX_AuthSessions_TokenHash", "AuthSessions", "TokenHash", unique: true);
        migrationBuilder.CreateIndex("IX_AuthSessions_UserId_ClientType", "AuthSessions", new[] { "UserId", "ClientType" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable("AuthSessions");
}
