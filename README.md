# Assistente Financeiro Pessoal

Aplicativo web minimalista para controle financeiro pessoal. Registre entradas e saídas e o sistema calcula automaticamente saldos, limites de gastos e metas.

## Como rodar

### Opção 1: Node.js (recomendado)

```bash
node server.js
```

Acesse: `http://localhost:8000`.

### Opção 2: Python

```bash
python -m http.server 8000
```

Acesse: `http://localhost:8000`.

## Estrutura

- `index.html`: layout e estrutura da interface.
- `styles.css`: estilos responsivos e minimalistas.
- `app.js`: lógica de cálculos, armazenamento e renderização.
- `server.js`: servidor HTTP simples para executar localmente.
