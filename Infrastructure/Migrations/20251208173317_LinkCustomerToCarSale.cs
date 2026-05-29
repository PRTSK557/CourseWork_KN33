using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class LinkCustomerToCarSale : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "customer_contact",
                table: "car_sales");

            migrationBuilder.DropColumn(
                name: "customer_name",
                table: "car_sales");

            migrationBuilder.AlterColumn<Guid>(
                name: "customer_id",
                table: "car_sales",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_car_sales_customer_id",
                table: "car_sales",
                column: "customer_id");

            migrationBuilder.AddForeignKey(
                name: "fk_car_sales_customers_customer_id",
                table: "car_sales",
                column: "customer_id",
                principalTable: "customers",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_car_sales_customers_customer_id",
                table: "car_sales");

            migrationBuilder.DropIndex(
                name: "ix_car_sales_customer_id",
                table: "car_sales");

            migrationBuilder.AlterColumn<Guid>(
                name: "customer_id",
                table: "car_sales",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddColumn<string>(
                name: "customer_contact",
                table: "car_sales",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "customer_name",
                table: "car_sales",
                type: "character varying(200)",
                maxLength: 200,
                nullable: false,
                defaultValue: "");
        }
    }
}
