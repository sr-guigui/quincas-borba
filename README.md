# Quincas Borba — GitHub Pages

Chatbot literário de Machado de Assis, com interface e imagens do projeto original. Não usa servidor Python, Docker, Hugging Face, API paga ou chave. O GitHub Actions baixa, verifica e publica os pesos Qwen2.5 1.5B Instruct Q3_K_M (aprox. 824 MB) do registro público do Ollama e o motor Wllama 4.0.0 do npm **durante o build**. Depois do deploy, o navegador recebe tudo do GitHub Pages e faz a inferência em CPU/RAM local. O GitHub não processa as conversas. As mensagens não são enviadas a uma API.

## Publicar

1. Crie um repositório público no GitHub (branch `main`).
2. Extraia o ZIP e envie todos os arquivos e pastas, inclusive a pasta oculta `.github`, diretamente para a raiz do repositório. Use Git ou GitHub Desktop para preservar arquivos ocultos. Não envie o ZIP como um único arquivo.
3. No repositório, abra **Settings > Pages > Build and deployment > Source > GitHub Actions**.
4. Abra **Actions > Publicar chatbot no GitHub Pages > Run workflow** (branch main). Se já houve execução com falha antes de configurar Pages, execute novamente.
5. Após os jobs `build` e `deploy` ficarem verdes, abra o endereço em Settings > Pages (normalmente `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`).
6. Envie uma mensagem. O primeiro acesso ao motor baixa cerca de 824 MB, com progresso. O modelo pode ser reutilizado pelo cache do navegador; espaço suficiente em disco e RAM é necessário. Use Chrome ou Edge atualizado em desktop. A resposta pode demorar em CPU de um único thread. Não é necessário WebGPU.

## Estrutura

- `index.html` — interface, histórico temporário, envio de mensagens.
- `static/ai.js` — execução local, contexto limitado e geração de texto.
- `static/style.css`, `static/assets/`, `static/quincas.webp` — visual original; fontes personalizadas não são incluídas, com Georgia como alternativa.
- `personagem.txt` — perfil e fatos literários fornecidos no projeto, regras adicionais de fidelidade.
- `.github/workflows/pages.yml` — publicação automatizada e validação do tamanho.
- `scripts/download_model.py` — download de pesos e licença, conferindo SHA-256.

## Limitações

O ZIP contém o código e assets, não os pesos de 824 MB. O download é automático no build. O site publicado deve ficar abaixo de 1 GB. GitHub Pages tem limites de tamanho e banda; o download por muitos visitantes pode atingir a cota. O modelo é compacto e pode errar fatos ou produzir respostas pouco naturais; as instruções reduzem, mas não eliminam, alucinações. É uma interpretação ficcional, não citações originais. O histórico fica na aba e desaparece ao recarregar. Testes de sintaxe locais não substituem o primeiro deploy real e a execução do modelo em seu navegador.

## Licenças e fontes técnicas

Qwen2.5-1.5B-Instruct: Apache 2.0 (licença incluída automaticamente no site). Wllama: MIT. Atribuição e licenças mantidas na publicação. Consulte a documentação em https://github.com/ngxson/wllama e https://docs.github.com/en/pages. Verifique os direitos de publicação dos assets fornecidos antes de tornar o repositório público.
