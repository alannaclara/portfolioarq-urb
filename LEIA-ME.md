# Portfólio — Alanna Clara Machado

Site estático (HTML + CSS + JavaScript), sem instalação. Animações com GSAP, ScrollTrigger e Lenis (scroll suave), carregados via CDN.

## Estrutura

```
index.html              Página inicial (hero, projetos, sobre, softwares, contato)
casa-de-patios.html     Projeto 01
praca-do-ru.html        Projeto 02
atelie-de-arte.html     Projeto 03
assets/css/style.css    Estilos (cores e fontes no topo, em :root)
assets/js/main.js       Animações e interações
assets/img/             Renders e pranchas em WebP
assets/docs/            Currículo em PDF (botão "Baixar currículo")
```

## Ver no computador

Abra um terminal nesta pasta e rode:

```
python -m http.server 5510
```

Depois acesse http://localhost:5510

## Atualizar

- **Currículo:** substitua `assets/docs/curriculo-alanna-clara-machado.pdf` mantendo o mesmo nome.
- **Publicar alterações:** depois de editar, rode na pasta do projeto:

```
git add -A
git commit -m "Atualiza portfólio"
git push
```

O GitHub Pages atualiza o site em 1–2 minutos.

Se alterar `style.css` ou `main.js`, troque também o número de versão no fim dos links (`?v=20261201-4`) nos 4 arquivos `.html`. Assim os visitantes recebem os arquivos novos na hora, em vez da cópia antiga guardada pelo navegador.

## Publicar (grátis)

- **Netlify Drop:** acesse app.netlify.com/drop e arraste esta pasta inteira. O site fica no ar em segundos.
- **GitHub Pages:** suba a pasta para um repositório, depois vá em Settings → Pages → Deploy from branch.
- **Vercel:** importe o repositório; não precisa de configuração.

## Adicionar um projeto novo

1. Duplique um dos arquivos de projeto (ex.: `atelie-de-arte.html`) e troque textos e imagens.
2. Coloque as imagens em `assets/img/` (de preferência em `.webp`, com até 2400 px de largura).
3. Em `index.html`, copie um bloco `<article class="project-card">` e aponte para a nova página.
4. Atualize os links de "Próximo projeto" no fim de cada página.
