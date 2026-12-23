# Licences and credits

This package combines original project work with Copernicus elevation and satellite data, CC0 rock detail, separately licensed reference photographs and software dependencies. The licences below apply to their identified parts; no single blanket licence overrides third-party rights.

## Original model and documentation — CC BY 4.0

The original Kharpocho fort geometry and the original research and documentation text are licensed under the **Creative Commons Attribution 4.0 International licence**. The land data, the rock detail and the photographs below keep their own terms.

[CC BY 4.0 summary](https://creativecommons.org/licenses/by/4.0/) · [Full legal text](https://creativecommons.org/licenses/by/4.0/legalcode)

You may share and adapt these original assets, including for commercial purposes, subject to that licence. Give appropriate credit, link to the licence and indicate modifications. Do not imply endorsement by the project, reference authors or heritage institutions.

Suggested credit:

> Kharpocho — The Ancient Guardian of Skardu, digital reconstruction project, 2026. Licensed CC BY 4.0. Historically informed interpretation; not a measured survey. Changes: describe your modifications.

This licence grant does not include the reference photographs listed below, quoted or linked publications, trademarks, or dependencies. The model does not claim a precise measured record of the real monument.

## Land data — Copernicus

- **Elevation:** Copernicus DEM GLO-30. © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under Copernicus by the European Union and ESA; all rights reserved.
- **Colour:** contains modified Copernicus Sentinel data 2025 (Sentinel-2).
- **Local files:** `public/land/`.
- **Changes:** resampled, colour-corrected and sharpened; fine rock relief added around the fort; light and shadow computed from the result.

The organisations in charge of the Copernicus programme accept no liability for this use of the data and do not endorse it.

## Rock Face — CC0

- **Asset:** [Rock Face, Poly Haven](https://polyhaven.com/a/rock_face). Processing by Dario Barresi, photography by Greg Zaal.
- **Licence:** [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- **Use:** close-up detail of the rock and the walls, with colour adjusted. It was not captured at Kharpocho.

## Original application and generation code — MIT

Copyright (c) 2026 Kharpocho Digital Reconstruction Project contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The MIT grant covers original application, interface and model-generation code, including `src/`, `tools/`, the HTML interface and original configuration. Third-party packages retain their own notices and licences.

## Reference photographs — separate licences

### Aerial view of Kharpocho Fort

- **Photographer:** Hannan Balti.
- **Source:** [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Aerial_view_of_Kharpocho_Fort.jpg).
- **Licence:** [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/).
- **Local file:** `public/references/aerial.jpg`.
- **Changes:** Resized for the web.

Suggested credit: “Aerial view of Kharpocho Fort,” Hannan Balti, 2018, via Wikimedia Commons, CC BY-SA 4.0. Resized.

Retain the author, source and licence when redistributing this image. Adaptations of this photograph are subject to its share-alike terms. The image is not licensed under the project's CC BY 4.0 or MIT grants.

### Skardu Fort Entrance 2024

- **Photographer:** MBurch.
- **Source:** [Wikimedia Commons file page](https://commons.wikimedia.org/wiki/File:Skardu_Fort_Entrance_2024.jpg).
- **Status:** [CC0 1.0 Universal Public Domain Dedication](https://creativecommons.org/publicdomain/zero/1.0/).
- **Local file:** `public/references/entrance.jpg`.
- **Changes:** Resized for the web.

Credit is retained as a provenance record: “Skardu Fort Entrance 2024,” MBurch, 2024, via Wikimedia Commons, CC0 1.0.

## Research publications and dependencies

DOAM inventory entries and the Max Klimburg chapter are cited and linked as research references. Their contents are not relicensed by this project. They are not included as project-owned assets.

Three.js, Vite and other installed packages keep their own licences in their package directories. The Archivo typeface in `public/fonts/` is licensed under the SIL Open Font License 1.1.

Photographers, publishers, DOAM, Archnet and Wikimedia Commons do not endorse this reconstruction.
