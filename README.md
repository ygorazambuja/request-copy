<img src="assets/icon.svg" width="64" height="64" alt="">

# request-copy

Extensão do Chrome que adiciona a aba **Request Copy** no DevTools. Ela lista os requests da página com método, status, tipo, tempo e tamanho.

- **Clique** num request: abre os detalhes (URL, enviado, recebido).
- **Botão direito**: copia no formato escolhido (Texto, JSON ou Compacto).
- **Compacto**: JSON enxuto para colar em agentes de IA. Listas ficam com os 2 primeiros itens, textos com 200 caracteres, e valores de chaves como `token`, `password` e `api_key` viram `***` (no corpo e na query string). Inclui horário de início e duração de cada request.
- **Copiar visíveis**: copia todos os requests que passam nos filtros.
- **Marcar vários**: **Ctrl+clique** (ou **Espaço** na linha focada) marca requests; o botão vira **Copiar marcados** e copia só eles, mesmo que um filtro os esconda depois. **Esc** desmarca.
- **Filtros**: URL, método, tipo (Fetch/XHR por padrão), status. Filtros e formato ficam salvos.
- **Preservar log**: mantém a lista ao navegar; desligado, ela limpa como a aba Network.

[![Baixar a última versão](https://img.shields.io/github/v/release/ygorazambuja/request-copy?label=Baixar%20zip&style=for-the-badge)](https://github.com/ygorazambuja/request-copy/releases/latest/download/request-copy.zip)

## Instalar

1. Baixe o zip pelo botão acima e descompacte numa pasta que vai ficar (o navegador carrega a extensão dela).
2. `chrome://extensions` (ou `brave://extensions`) → ative **Modo do desenvolvedor**.
3. **Carregar sem compactação** → selecione a pasta descompactada.
4. Feche e reabra o DevTools.

Para atualizar: baixe o zip novo, substitua o conteúdo da pasta e clique em **↻** no card da extensão.

Fora da Chrome Web Store o navegador não instala extensão direto por link, por isso o botão baixa o zip.

## Testes

```powershell
node --test
```

## Desenvolvimento

Use **Carregar sem compactação** apontando para esta pasta do repositório.

Depois de alterar o código: clique em **↻** no card da extensão e reabra o DevTools. Não precisa gerar zip para uso próprio.

## Gerar zip (para compartilhar)

```powershell
.\build.ps1
```

Gera `dist/request-copy-<versão>.zip`. Quem receber descompacta e usa **Carregar sem compactação** (ou arrasta a pasta para `chrome://extensions` com o Modo do desenvolvedor ligado).

## Publicar release

Suba `version` no `manifest.json`, commite e crie a tag com a mesma versão:

```powershell
git tag v1.2; git push origin v1.2
```

O workflow `release` roda os testes, gera o zip e publica a release com `request-copy.zip` anexado.

## Limites

- O Chrome não permite adicionar itens no menu de botão direito da aba Network, por isso é uma aba própria.
- Só captura requests feitos com o DevTools aberto.
