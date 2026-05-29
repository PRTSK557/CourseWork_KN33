using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Application.Common.Interfaces.Ai;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.Ai;

public class GeminiDescriptionService : IAiDescriptionService
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private readonly HttpClient _httpClient;
    private readonly GeminiSettings _settings;
    private readonly ILogger<GeminiDescriptionService> _logger;

    public GeminiDescriptionService(
        HttpClient httpClient,
        IOptions<GeminiSettings> settings,
        ILogger<GeminiDescriptionService> logger)
    {
        _httpClient = httpClient;
        _settings = settings.Value;
        _logger = logger;
    }

    public Task<string?> GenerateCarSummaryAsync(
        CarAiDescriptionContext context,
        CancellationToken cancellationToken = default)
    {
        var year = context.Year.Year;
        var prompt =
            $"""
             Напиши короткий, захопливий та професійний опис автомобіля українською мовою (3–4 стислих речення).
             Згадай історичний контекст моделі, культурне значення JDM (якщо доречно) або помітні технічні факти.
             Не використовуй марковані списки. Не вигадуй точних характеристик, яких немає у даних.

             Дані автомобіля:
             - Марка: {context.Make}
             - Модель: {context.Model}
             - Рік: {year}
             - Колір: {context.Color}
             - Ціна: {context.Price:N0} (умовних одиниць)
             """;

        return GenerateContentAsync(prompt, cancellationToken);
    }

    public Task<string?> GenerateCarPartSummaryAsync(
        CarPartAiDescriptionContext context,
        CancellationToken cancellationToken = default)
    {
        var vehicle = context.CarMake is not null && context.CarModel is not null
            ? $"{context.CarMake} {context.CarModel}"
            : "невідомий автомобіль";

        var prompt =
            $"""
             Напиши короткий, захопливий та професійний опис автозапчастини українською мовою (3–4 стислих речення).
             Поясни, для чого потрібна ця деталь і чому важлива її якість. Не використовуй марковані списки.

             Дані запчастини:
             - Назва: {context.Name}
             - Номер деталі: {context.PartNumber}
             - Статус відстеження: {context.TrackingStatus}
             - Автомобіль: {vehicle}
             """;

        return GenerateContentAsync(prompt, cancellationToken);
    }

    private async Task<string?> GenerateContentAsync(string prompt, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_settings.ApiKey))
        {
            _logger.LogWarning("Gemini API key is not configured; skipping AI summary generation.");
            return null;
        }

        var url =
            $"https://generativelanguage.googleapis.com/v1beta/models/{_settings.Model}:generateContent?key={_settings.ApiKey}";

        var requestBody = new GeminiGenerateContentRequest(
            new[]
            {
                new GeminiContent(new[] { new GeminiPart(prompt) })
            });

        try
        {
            using var response = await _httpClient.PostAsJsonAsync(url, requestBody, JsonOptions, cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync(cancellationToken);
                _logger.LogWarning(
                    "Gemini API returned {StatusCode}: {Body}",
                    (int)response.StatusCode,
                    errorBody);
                return null;
            }

            var payload = await response.Content.ReadFromJsonAsync<GeminiGenerateContentResponse>(
                JsonOptions,
                cancellationToken);

            var text = payload?.Candidates?
                .FirstOrDefault()?
                .Content?
                .Parts?
                .FirstOrDefault()?
                .Text?

                .Trim();

            return string.IsNullOrWhiteSpace(text) ? null : text;
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            _logger.LogWarning(ex, "Failed to generate AI summary via Gemini.");
            return null;
        }
    }

    private sealed record GeminiGenerateContentRequest(GeminiContent[] Contents);

    private sealed record GeminiContent(GeminiPart[] Parts);

    private sealed record GeminiPart(string Text);

    private sealed record GeminiGenerateContentResponse(GeminiCandidate[]? Candidates);

    private sealed record GeminiCandidate(GeminiContent? Content);

}
