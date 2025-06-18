# Configuration Files

## imagery-services.json

This file contains the default imagery services configuration for the basemap settings.

### Structure

```json
{
  "imageryServices": [
    {
      "url": "https://example.com/tile/{z}/{y}/{x}",
      "name": "Display Name",
      "fullExtent": [minX, minY, maxX, maxY],
      "type": "TileImage"
    }
  ]
}
```

### Fields

- **url**: The tile service URL with `{z}/{y}/{x}` placeholders for zoom, y, and x coordinates
- **name**: Display name shown in the UI (typically the year or source name)
- **fullExtent**: Geographic extent as `[minX, minY, maxX, maxY]` in map coordinates
- **type**: Service type, typically `"TileImage"` or `"XYZ"`

### Adding New Services

1. Add a new object to the `imageryServices` array
2. Ensure all required fields are present
3. Use HTTPS URLs only
4. Test the service URL before adding

### Maintenance

- To add new imagery years, simply append to the array
- To remove services, delete the corresponding object
- Order in the array determines display order in the UI
- Changes to this file require an application restart to take effect 