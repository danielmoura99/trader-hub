<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:traderhub-conventions -->
# Convenções do projeto (TraderHub)

## Estrutura de pastas por página
Cada página (segmento de rota no App Router) é uma **pasta com o nome da página**, contendo:
- `page.tsx` — a rota.
- `_actions/` — Server Actions da página.
- `_components/` — componentes específicos da página.
- `_columns/` — definições de colunas de tabela (**apenas quando a página tem tabelas**).

Pastas com prefixo `_` são privadas (o Next não as trata como rota). Itens **compartilhados**
entre páginas ficam em `components/` (UI shadcn em `components/ui`), `lib/` e `hooks/`.

Exemplo:
```
app/(app)/extrato/
  page.tsx
  _actions/
  _components/
  _columns/
```

## Outras convenções
- **Idioma:** rotas e textos em pt-BR; identificadores de código em inglês.
- **Design system:** shadcn/ui (style Rhea · base Zinc · accent Azul) + Tailwind. Dark + Light.
- O planejamento detalhado de cada página está em `.plans/` (ver `.plans/README.md`).
<!-- END:traderhub-conventions -->

