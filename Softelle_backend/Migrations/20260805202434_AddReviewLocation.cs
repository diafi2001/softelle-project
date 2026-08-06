using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Softelle.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddReviewLocation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "location",
                table: "reviews",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "location",
                table: "reviews");
        }
    }
}
