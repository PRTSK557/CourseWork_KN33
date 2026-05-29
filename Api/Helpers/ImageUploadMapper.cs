using Application.Common.Models;

namespace Api.Helpers;

public static class ImageUploadMapper
{
    public static ImageUpload? FromFormFile(IFormFile? file)
    {
        if (file is null || file.Length == 0)
        {
            return null;
        }

        return new ImageUpload(file.OpenReadStream(), file.FileName, file.ContentType);
    }
}
