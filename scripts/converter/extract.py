"""Extract only the expected model and texture files from the supplied ZIP."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from sys import argv
from zipfile import ZipFile

SHA256 = "050fd77edf35a2f3b5341acb3fc9605b50eb81d8d7bd3fcf1ba4ac28df57faf1"


def extract(path):
    binary = Path(path).read_bytes()
    if sha256(binary).hexdigest() != SHA256:
        raise ValueError("This converter only accepts the original P1 archive.")
    textures = Path("textures")
    textures.mkdir(exist_ok=True)
    with ZipFile(BytesIO(binary)) as outer:
        with ZipFile(BytesIO(outer.read("source/mclaren-p1.zip"))) as middle:
            with ZipFile(BytesIO(middle.read("source/ac-mclaren-p1.zip"))) as inner:
                for archive in (outer, middle, inner):
                    for name in archive.namelist():
                        if name.startswith("textures/") and name.lower().endswith((".png", ".jpeg")):
                            (textures / Path(name).name).write_bytes(archive.read(name))
                data = inner.read("source/mclaren_p1_c4d.zip")
                with ZipFile(BytesIO(data)) as source:
                    Path("p1.fbx").write_bytes(source.read("mclaren_p1.c4d.fbx"))


if __name__ == "__main__":
    if len(argv) != 2:
        raise SystemExit("python extract.py path/to/mclaren-p1-wwwvecarzcom.zip")
    extract(argv[1])
