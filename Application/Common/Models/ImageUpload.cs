namespace Application.Common.Models;

/// <summary>
/// Framework-agnostic image payload passed from the API layer into command handlers.
/// </summary>
public sealed class ImageUpload : IDisposable
{
    private readonly Stream _content;
    private readonly bool _disposeStream;

    public ImageUpload(Stream content, string fileName, string contentType, bool disposeStream = true)
    {
        _content = content;
        _disposeStream = disposeStream;
        FileName = fileName;
        ContentType = contentType;
    }

    public string FileName { get; }
    public string ContentType { get; }

    public Stream OpenReadStream() => _content;

    public void Dispose()
    {
        if (_disposeStream)
        {
            _content.Dispose();
        }
    }
}
