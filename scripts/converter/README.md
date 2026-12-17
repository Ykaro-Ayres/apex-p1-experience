# Conversão local do P1

A conversão é opcional. O HTML portátil já inclui o carro. Estes scripts reproduzem a transformação do ZIP original fornecido pelo usuário em um GLB para uso privado. A autoria do FBX e a autorização de publicação precisam ser verificadas antes de compartilhar a geometria, as texturas ou imagens derivadas.

## Pré-requisitos

- Python 3, Blender 4.3.2 e Node compatível com o projeto.
- Dependências do projeto instaladas com `npm ci`, incluindo `meshoptimizer` 0.22.0.
- Arquivo original `mclaren-p1-wwwvecarzcom.zip` na pasta Downloads. O extrator confere o SHA-256 antes de abrir os ZIPs internos e só copia o FBX e as texturas previstas.

## Windows

Abra o PowerShell na pasta que contém este arquivo. Com Python, Blender e Node disponíveis no PATH, execute os comandos abaixo. Se o Blender estiver fora do PATH, use o caminho completo de `blender.exe`.

```powershell
$scripts = (Get-Location).Path
$destino = New-Item -Type Directory -Path (Join-Path $env:TEMP ([guid]::NewGuid().ToString()))
Push-Location $destino.FullName
try {
    python "$scripts\extract.py" "$HOME\Downloads\mclaren-p1-wwwvecarzcom.zip"
    if ($LASTEXITCODE) { throw "Erro de extração" }
    blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P "$scripts\geometry.py"
    if ($LASTEXITCODE) { throw "Erro de conversão" }
    node "$scripts\pack.mjs"
    if ($LASTEXITCODE) { throw "Erro de compactação" }
    Get-FileHash .\p1.glb -Algorithm SHA256
    Write-Output $destino.FullName
} finally {
    Pop-Location
}
```

A pasta temporária contém o FBX, as texturas, os dados intermediários e dois arquivos GLB. A versão do aplicativo usa `p1.glb`, com a extensão `EXT_meshopt_compression`. A versão `p1-uncompressed.glb` facilita a inspeção em ferramentas sem suporte a Meshopt. Os dois arquivos incluem as texturas utilizadas.

## Dados do modelo

O Blender lê o FBX sem importar as animações. O conversor corrige normais ausentes, elimina faces sem área e vidros duplicados, preserva as UVs dos emblemas e adapta a trama da fibra de carbono. Os materiais PBR são ajustados para a iluminação do estúdio. As portas e a asa se movem em torno de referências visuais aproximadas.

| Propriedade | Resultado de referência |
| --- | --- |
| Eixos | Frente em +X, altura em +Y, motorista em −Z |
| Dimensões com retrovisores | 4,590 × 1,189 × 2,145 m em X, Y, Z |
| Grupos | Chassis, DoorL, DoorR, Wing |
| Geometria | 202.364 triângulos, 138.782 vértices, 66 primitivas |
| SHA-256 do GLB compactado | `c38ae9628c6cbdd07d87cecffdcdb4f6ee0811c6ac3f2050ac07e529a69a0c7a` |

Duas conversões com Blender 4.3.2 em Linux geraram o mesmo hash. Outras plataformas ou versões podem alterar a representação binária sem mudar a aparência.
