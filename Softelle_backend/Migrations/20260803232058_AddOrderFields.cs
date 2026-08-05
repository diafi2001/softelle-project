using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Softelle.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "image",
                table: "order_items",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "name",
                table: "order_items",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "discount",
                table: "order",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "notes",
                table: "order",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "order_number",
                table: "order",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "source",
                table: "order",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "subtotal",
                table: "order",
                type: "numeric",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "updated_at",
                table: "order",
                type: "timestamp with time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "image",
                table: "order_items");

            migrationBuilder.DropColumn(
                name: "name",
                table: "order_items");

            migrationBuilder.DropColumn(
                name: "discount",
                table: "order");

            migrationBuilder.DropColumn(
                name: "notes",
                table: "order");

            migrationBuilder.DropColumn(
                name: "order_number",
                table: "order");

            migrationBuilder.DropColumn(
                name: "source",
                table: "order");

            migrationBuilder.DropColumn(
                name: "subtotal",
                table: "order");

            migrationBuilder.DropColumn(
                name: "updated_at",
                table: "order");
        }
    }
}
