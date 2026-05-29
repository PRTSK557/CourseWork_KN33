using Api.Dtos;
using Api.Helpers;
using Application.Common.Auth;
using Application.Common.Cars.Commands;
using Application.Common.Cars.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/cars")]
public class CarsController : ControllerBase
{
    private readonly IMediator _mediator;

    public CarsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateCar([FromBody] CreateCarRequest request)
    {
        var command = new CreateCarCommand(
            request.Make,
            request.Model,
            request.VinNumber,
            request.Color,
            request.Price,
            request.Year
        );

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });
        
        return CreatedAtAction(
            nameof(GetCarById),
            new { id = result.Value },
            new { id = result.Value }
        );
    }

    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<CarResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllCars()
    {
        var query = new GetAllCarsQuery();
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        var response = result.Value?.Select(c => new CarResponse(
            c.Id,
            c.Make,
            c.Model,
            c.VinNumber,
            c.Color,
            c.Price,
            c.Status,
            c.Year,
            c.ImageUrl,
            c.AiSummary,
            c.CreatedAt,
            c.UpdatedAt
        ));

        return Ok(response);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CarResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetCarById(Guid id)
    {
        var query = new GetCarByIdQuery(id);
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        var car = result.Value;
        var response = new CarResponse(
            car!.Id,
            car.Make,
            car.Model,
            car.VinNumber,
            car.Color,
            car.Price,
            car.Status,
            car.Year,
            car.ImageUrl,
            car.AiSummary,
            car.CreatedAt,
            car.UpdatedAt
        );

        return Ok(response);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCar(Guid id, [FromForm] UpdateCarForm form)
    {
        var command = new UpdateCarCommand(
            id,
            form.Make,
            form.Model,
            form.Color,
            form.Price,
            form.RemoveImage,
            ImageUploadMapper.FromFormFile(form.Image));

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
        {
            return result.Error.Code switch
            {
                "Car.NotFound" => NotFound(new { message = result.Error }),
                _ => BadRequest(new { message = result.Error })
            };
        }

        return NoContent();
    }

    [HttpPatch("{id:guid}/status")]
    [Authorize(Policy = AuthPolicies.ManagerOrAdmin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCarStatus(Guid id, [FromBody] UpdateCarStatusRequest request)
    {
        var command = new UpdateCarStatusCommand(id, request.Status);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return NoContent();
    }
}