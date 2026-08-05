using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Softelle.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddProductBadge : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "badge",
                table: "products",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "badge",
                table: "products");
        }
    }
}
