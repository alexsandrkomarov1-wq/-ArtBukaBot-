# Optional photo metadata support

The KOMAROVA_CORE API starts without Pillow. Photo uploads and preservation of original files remain available; EXIF date/GPS extraction is marked unavailable when the optional image dependency is not installed.

Install this optional feature set with:

```bash
python -m pip install -r requirements-media.txt
```

The development test requirements include Pillow so photo metadata tests can run in CI. The base `requirements.txt` intentionally does not install it.
