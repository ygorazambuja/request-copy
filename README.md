<img src="assets/icon.svg" width="64" height="64" alt="">

# request-copy

Extensão do Chrome que adiciona a aba **Request Copy** no DevTools. Ela lista os requests da página com método, status, tipo, tempo e tamanho.

- **Clique** num request: abre os detalhes (URL, enviado, recebido).
- **Botão direito**: copia no formato escolhido (Texto ou JSON).
- **Copiar visíveis**: copia todos os requests que passam nos filtros.
- **Filtros**: URL, método, tipo (Fetch/XHR por padrão), status. Filtros e formato ficam salvos.
- **Preservar log**: mantém a lista ao navegar; desligado, ela limpa como a aba Network.

## Testes

```powershell
node --test
```

## Instalar

1. `chrome://extensions` → ative **Modo do desenvolvedor**.
2. **Carregar sem compactação** → selecione esta pasta.
3. Feche e reabra o DevTools.

Depois de alterar o código: clique em **↻** no card da extensão e reabra o DevTools. Não precisa gerar zip para uso próprio.

## Gerar zip (para compartilhar)

```powershell
.\build.ps1
```

Gera `dist/request-copy-<versão>.zip`. Quem receber descompacta e usa **Carregar sem compactação** (ou arrasta a pasta para `chrome://extensions` com o Modo do desenvolvedor ligado).

## Limites

- O Chrome não permite adicionar itens no menu de botão direito da aba Network, por isso é uma aba própria.
- Só captura requests feitos com o DevTools aberto.
- A lista não limpa ao navegar.
