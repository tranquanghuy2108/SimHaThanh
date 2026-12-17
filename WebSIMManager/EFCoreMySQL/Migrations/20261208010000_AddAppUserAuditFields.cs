using System;
using EFCoreMySQL.DataContext;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace EFCoreMySQL.Migrations;

[DbContext(typeof(SIMCenterDbContext))]
[Migration("20261208010000_AddAppUserAuditFields")]
public class AddAppUserAuditFields : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Giữ lại ngày tạo đã ghi ở migration trước.
        migrationBuilder.RenameColumn(name: "CreatedUtc", table: "AppUser", newName: "CreateTime");
        migrationBuilder.AddColumn<Guid>(name: "CreateBy", table: "AppUser", type: "char(36)", nullable: true, collation: "ascii_general_ci");
        migrationBuilder.AddColumn<Guid>(name: "UpdateBy", table: "AppUser", type: "char(36)", nullable: true, collation: "ascii_general_ci");
        migrationBuilder.AddColumn<DateTime>(name: "UpdateTime", table: "AppUser", type: "datetime(6)", nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "CreateBy", table: "AppUser");
        migrationBuilder.DropColumn(name: "UpdateBy", table: "AppUser");
        migrationBuilder.DropColumn(name: "UpdateTime", table: "AppUser");
        migrationBuilder.RenameColumn(name: "CreateTime", table: "AppUser", newName: "CreatedUtc");
    }
}
