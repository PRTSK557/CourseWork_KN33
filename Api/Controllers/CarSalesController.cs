using Api.Dtos;
using Application.Common.Auth;
using Application.Common.CarSales.Commands;
using Application.Common.CarSales.Queries;
using Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/car-sales")]
public class CarSalesController : ControllerBase
{
    private readonly IMediator _mediator;

    public CarSalesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [ProducesResponseType(typeof(Guid), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateSale([FromBody] CreateCarSaleRequest request)
    {
        var command = new CreateCarSaleCommand(
            request.CarId,
            request.CustomerId, 
            request.SaleNumber,
            request.Title,
            request.Description,
            request.Priority,
            request.ScheduledDate
        );

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return CreatedAtAction(
            nameof(GetSaleById),
            new { id = result.Value },
            new { id = result.Value }
        );
    }

    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<CarSaleResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllSales()
    {
        var query = new GetAllCarSalesQuery();
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        var response = result.Value?.Select(s => MapToResponse(s));

        return Ok(response);
    }

    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(CarSaleResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetSaleById(Guid id)
    {
        var query = new GetCarSaleByIdQuery(id);
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(MapToResponse(result.Value!));
    }
    
    [HttpGet("car/{carId:guid}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IEnumerable<CarSaleResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetSalesByCarId(Guid carId)
    {
        var query = new GetCarSalesByCarIdQuery(carId);
        var result = await _mediator.Send(query);

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        var response = result.Value?.Select(s => MapToResponse(s));

        return Ok(response);
    }

    private static CarSaleResponse MapToResponse(Domain.Entities.CarSale s)
    {
        // Now that .Include(s => s.Customer) is in your Queries, this won't be null
        var customerName = s.Customer != null
            ? $"{s.Customer.FirstName} {s.Customer.LastName}"
            : "Prospect"; // Fallback for walk-ins/incomplete data

        var customerContact = s.Customer?.PhoneNumber ?? "No Contact Info";

        return new CarSaleResponse(
            s.Id,
            s.SaleNumber,
            s.CarId,
            s.CustomerId,
            customerName,
            customerContact,
            s.Title,
            s.Description,
            s.Priority,
            s.Status,
            s.ScheduledDate,
            s.CompletedAt,
            s.CompletionNotes,
            s.CreatedAt,
            s.UpdatedAt
        );
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = AuthPolicies.AdminOnly)]
    public async Task<IActionResult> UpdateSale(Guid id, [FromBody] UpdateCarSaleRequest request)
    {
        var command = new UpdateCarSaleCommand(
            id,
            request.Title,
            request.Description,
            (SalePriority)request.Priority, // Ensure this maps correctly to SalePriority
            request.ScheduledDate
        );

        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
        {
            // Return 400 instead of 500
            return BadRequest(new { message = result.Error });
        }

        return NoContent();
    }

    [HttpPatch("{id:guid}/start")]
    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> StartSale(Guid id)
    {
        var command = new StartCarSaleCommand(id);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return NoContent();
    }

    [HttpPost("{id:guid}/complete")]
    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CompleteSale(Guid id, [FromBody] CompleteCarSaleRequest? request)
    {
        var command = new CompleteCarSaleCommand(id, request?.CompletionNotes ?? string.Empty);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return NoContent();
    }

    [HttpPost("{id:guid}/cancel")]
    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> CancelSale(Guid id)
    {
        var command = new CancelCarSaleCommand(id);
        var result = await _mediator.Send(command);

        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return NoContent();
    }
}