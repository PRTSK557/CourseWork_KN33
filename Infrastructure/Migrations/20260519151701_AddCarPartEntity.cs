using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCarPartEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "car_parts",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    car_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    part_number = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    cost = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    tracking_status = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_car_parts", x => x.id);
                    table.ForeignKey(
                        name: "fk_car_parts_cars_car_id",
                        column: x => x.car_id,
                        principalTable: "cars",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "car_part_modification_schedules",
                columns: table => new
                {
                    car_part_id = table.Column<Guid>(type: "uuid", nullable: false),
                    modification_schedule_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_car_part_modification_schedules", x => new { x.car_part_id, x.modification_schedule_id });
                    table.ForeignKey(
                        name: "fk_car_part_modification_schedules_car_parts_car_part_id",
                        column: x => x.car_part_id,
                        principalTable: "car_parts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_car_part_modification_schedules_modification_schedules_modi",
                        column: x => x.modification_schedule_id,
                        principalTable: "modification_schedules",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_car_part_modification_schedules_modification_schedule_id",
                table: "car_part_modification_schedules",
                column: "modification_schedule_id");

            migrationBuilder.CreateIndex(
                name: "ix_car_parts_car_id",
                table: "car_parts",
                column: "car_id");

            migrationBuilder.CreateIndex(
                name: "ix_car_parts_part_number",
                table: "car_parts",
                column: "part_number");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "car_part_modification_schedules");

            migrationBuilder.DropTable(
                name: "car_parts");
        }
    }
}
