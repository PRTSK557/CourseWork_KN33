using Api.Dtos;
using Api.Helpers;
using Application.Common.Auth;
using Application.Common.CarParts;
using Application.Common.CarParts.Commands;
using Application.Common.CarParts.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/car-parts")]
public class CarPartsController : ControllerBase
{
    private readonly IMediator _mediator;

    public CarPartsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CreateCarPart([FromBody] CreateCarPartRequest request)
    {
        var command = new CreateCarPartCommand(
            request.CarId,
            request.Name,
            request.PartNumber,
            request.Cost,
            request.TrackingStatus,
            request.Description,
            request.GenerateAiSummary);

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
        {
            return result.Error.Code switch
            {
                "Car.NotFound" => NotFound(new { message = result.Error }),
                _ => BadRequest(new { message = result.Error })
            };
        }

        return CreatedAtAction(
            nameof(GetCarPartById),
            new { id = result.Value },
            new { id = result.Value });
    }

    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<CarPartResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetCarParts([FromQuery] Guid? carId)
    {
        var result = await _mediator.Send(new GetCarPartsQuery(carId));

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value?.Select(ToResponse));
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CarPartResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetCarPartById(Guid id)
    {
        var result = await _mediator.Send(new GetCarPartByIdQuery(id));

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(ToResponse(result.Value!));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCarPart(Guid id, [FromForm] UpdateCarPartForm form)
    {
        var command = new UpdateCarPartCommand(
            id,
            form.Name,
            form.Description,
            form.PartNumber,
            form.Cost,
            form.TrackingStatus,
            form.RemoveImage,
            ImageUploadMapper.FromFormFile(form.Image),
            form.GenerateAiSummary);

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
        {
            return result.Error.Code switch
            {
                "CarPart.NotFound" => NotFound(new { message = result.Error }),
                _ => BadRequest(new { message = result.Error })
            };
        }

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteCarPart(Guid id)
    {
        var result = await _mediator.Send(new DeleteCarPartCommand(id));

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return NoContent();
    }

    private static CarPartResponse ToResponse(CarPartDto dto) =>
        new(
            dto.Id,
            dto.CarId,
            dto.Name,
            dto.Description,
            dto.PartNumber,
            dto.Cost,
            dto.TrackingStatus,
            dto.ImageUrl,
            dto.CreatedAt,
            dto.UpdatedAt,
            dto.ModificationScheduleIds);
}
