using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Softelle.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddClientAdminRole : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "admin_role",
                table: "clients",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "admin_role",
                table: "clients");
        }
    }
}
