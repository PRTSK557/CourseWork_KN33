namespace Application.Common.Storage;

public class FileStorageOptions
{
    public const string SectionName = "FileStorage";

    public long MaxFileSizeBytes { get; set; } = 5 * 1024 * 1024;

    public string[] AllowedExtensions { get; set; } = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
}
