// Geographic photographs are modern visual references, not period photographs.
// The local version is preferred after the repository photo-cache workflow imports it.
export const PHOTO_SOURCES = {
  "ru": {
    "file": "Saint_Basil's_Cathedral_and_the_Red_Square.jpg",
    "author": "U.S. Department of State",
    "license": "Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/85/Saint_Basil's_Cathedral_and_the_Red_Square.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Saint_Basil's_Cathedral_and_the_Red_Square.jpg"
  },
  "jp": {
    "file": "View_of_Mount_Fuji_from_Lake_Tanzawa_02.jpg",
    "author": "Quercus acuta",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/6/61/View_of_Mount_Fuji_from_Lake_Tanzawa_02.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:View_of_Mount_Fuji_from_Lake_Tanzawa_02.jpg"
  },
  "us": {
    "file": "Statue_of_liberty_in_the_landscape.jpg",
    "author": "Photographs by JarrahTree",
    "license": "CC BY 2.5 AU",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5/au/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/5/54/Statue_of_liberty_in_the_landscape.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Statue_of_liberty_in_the_landscape.jpg"
  },
  "sahara": {
    "file": "Dunas_del_Sahara.jpg",
    "author": "Fraguando",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/d/da/Dunas_del_Sahara.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Dunas_del_Sahara.jpg"
  },
  "libya": {
    "file": "Libya_4983_Tadrart_Acacus_Luca_Galuzzi_2007.jpg",
    "author": "Luca Galuzzi – www.galuzzi.it",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/8/8f/Libya_4983_Tadrart_Acacus_Luca_Galuzzi_2007.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Libya_4983_Tadrart_Acacus_Luca_Galuzzi_2007.jpg"
  },
  "eritrea": {
    "file": "Mountains_near_Asmara.JPG",
    "author": "Reinhard Dietrich",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "url": "https://upload.wikimedia.org/wikipedia/commons/d/d3/Mountains_near_Asmara.JPG",
    "page": "https://commons.wikimedia.org/wiki/File:Mountains_near_Asmara.JPG"
  },
  "cape-verde": {
    "file": "The_Valley_at_Paul_on_Santo_Antão,_Cape_Verde.jpg",
    "author": "As3.1415rin",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/The_Valley_at_Paul_on_Santo_Ant%C3%A3o%2C_Cape_Verde.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:The_Valley_at_Paul_on_Santo_Ant%C3%A3o%2C_Cape_Verde.jpg"
  },
  "spain": {
    "file": "Madrid_-_Plaza_Mayor.jpg",
    "author": "Zarateman",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Madrid_-_Plaza_Mayor.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Madrid_-_Plaza_Mayor.jpg"
  },
  "portugal": {
    "file": "Europa_-_Portugal_-_Lisboa_-_Belem_-_Torre_Belem_01.jpg",
    "author": "Pedro S. Bello",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Europa_-_Portugal_-_Lisboa_-_Belem_-_Torre_Belem_01.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Europa_-_Portugal_-_Lisboa_-_Belem_-_Torre_Belem_01.jpg"
  },
  "belgium": {
    "file": "Rozenhoedkaai_Brugge.jpg",
    "author": "Hans Hillewaert",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Rozenhoedkaai_Brugge.jpg",
    "page": "https://commons.wikimedia.org/wiki/File:Rozenhoedkaai_Brugge.jpg"
  },
  "italy": {
    "file": "Roma_coliseo.JPG",
    "author": "Gisela huerta",
    "license": "CC0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "url": "https://commons.wikimedia.org/wiki/Special:FilePath/Roma_coliseo.JPG",
    "page": "https://commons.wikimedia.org/wiki/File:Roma_coliseo.JPG"
  }
};
export const photoSource = id => PHOTO_SOURCES[id] || null;
export const photoLocal = id => new URL('../assets/m3-cinema/photos/'+id+'.webp',import.meta.url).href;
