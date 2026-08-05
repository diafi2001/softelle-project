using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Softelle.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddWilayaCommuneRealDataAttributes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ar_name",
                table: "willayas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "code",
                table: "willayas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "latitude",
                table: "willayas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "longitude",
                table: "willayas",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ar_name",
                table: "communes",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "latitude",
                table: "communes",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "longitude",
                table: "communes",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "post_code",
                table: "communes",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ar_name",
                table: "willayas");

            migrationBuilder.DropColumn(
                name: "code",
                table: "willayas");

            migrationBuilder.DropColumn(
                name: "latitude",
                table: "willayas");

            migrationBuilder.DropColumn(
                name: "longitude",
                table: "willayas");

            migrationBuilder.DropColumn(
                name: "ar_name",
                table: "communes");

            migrationBuilder.DropColumn(
                name: "latitude",
                table: "communes");

            migrationBuilder.DropColumn(
                name: "longitude",
                table: "communes");

            migrationBuilder.DropColumn(
                name: "post_code",
                table: "communes");
        }
    }
}
