using Api.Dtos;
using Application.Common.Auth.Commands;
using Application.Auth.Queries; // Додамо цей namespace нижче
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IMediator _mediator;

    public AuthController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        var result = await _mediator.Send(new RegisterUserCommand(
            request.Email,
            request.Password,
            request.UserName));

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(ToResponse(result.Value!));
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var result = await _mediator.Send(new LoginCommand(request.Email, request.Password));

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(ToResponse(result.Value!));
    }

    // НОВЕ: Ендпоінт для отримання списку користувачів (тільки для Admin)
    [HttpGet("users")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(IEnumerable<UserDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> GetUsers()
    {
        var result = await _mediator.Send(new GetUsersQuery());

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    // НОВЕ: Ендпоінт для зміни ролі користувача (тільки для Admin)
    [HttpPost("users/{userId}/role")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AssignRole(string userId, [FromBody] AssignUserRoleRequest request)
    {
        var result = await _mediator.Send(new AssignUserRoleCommand(userId, request.Role));

        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok();
    }

    private static AuthResponse ToResponse(Application.Common.Auth.AuthTokenResponse response) =>
        new(response.Token, response.UserId, response.UserName, response.Roles);
}